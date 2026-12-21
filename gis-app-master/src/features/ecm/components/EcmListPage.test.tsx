import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EcmDecision, EcmListId, EcmRole, EcmStatus } from "../enums";
import EcmListPage from "./EcmListPage";

const mocks = vi.hoisted(() => ({
  router: { replace: vi.fn(), push: vi.fn() },
  role: "dd",
  getEcmMeetings: vi.fn(),
  getEcmEligible: vi.fn(),
  getEcmMeeting: vi.fn(),
  createEcmMeeting: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => mocks.router }));
vi.mock("../hooks", () => ({ useEcmRole: () => mocks.role }));
vi.mock("../services", () => ({
  getEcmMeetings: mocks.getEcmMeetings,
  getEcmEligible: mocks.getEcmEligible,
  getEcmMeeting: mocks.getEcmMeeting,
  createEcmMeeting: mocks.createEcmMeeting,
  updateEcmMeeting: vi.fn(),
  uploadEcmMom: vi.fn(),
  changeEcmStatus: vi.fn(),
  savePreEcmDecision: vi.fn(),
  saveEcmDecision: vi.fn(),
  ecmErrorText: (e: Error) => e.message,
}));

const meeting = {
  id: 4,
  name: "1st Pre ECM",
  number: "PRE-001",
  date: "2026-12-21",
  status: EcmStatus.InProgress,
  statusLabel: "In Progress",
  projects: 1,
  marked: 0,
  pending: 1,
  cleared: 0,
  deferred: 0,
  hasMom: true,
  projectNames: ["Biodiversity Park"],
};

const detail = (over = {}) => ({
  ...meeting,
  mom: "/upload/mom.pdf",
  allProjectsMarked: false,
  canEdit: true,
  canChangeStatus: true,
  canMarkCleared: false,
  meetingDateReached: true,
  projectRows: [
    {
      pcivId: 238,
      name: "Biodiversity Park",
      decision: EcmDecision.Pending,
      decisionLabel: "Pending",
      markingComplete: false,
      canRecordDecision: true,
      posts: [],
      costHeads: [],
    },
  ],
  ...over,
});

describe("EcmListPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.role = EcmRole.Dd;
    mocks.getEcmMeetings.mockResolvedValue({ rows: [meeting] });
    mocks.getEcmEligible.mockResolvedValue([{ id: 238, name: "Biodiversity Park", added: false }]);
    mocks.getEcmMeeting.mockResolvedValue(detail());
  });

  it("lists the Pre ECMs for a DD and switches to Upcoming ECM", async () => {
    render(<EcmListPage initialList={EcmListId.PreUpcoming} />);
    expect(await screen.findByText("1st Pre ECM")).toBeTruthy();
    expect(mocks.getEcmMeetings).toHaveBeenCalledWith("pre", EcmRole.Dd, "");
    expect(screen.getByRole("button", { name: /^All\s*1/ }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(/1 project ready for a Pre ECM/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^Upcoming ECM/ }));
    expect(await screen.findByRole("heading", { level: 1, name: "Upcoming ECM" })).toBeTruthy();
    expect(mocks.router.replace).toHaveBeenLastCalledWith("/ecms/list?list=upcoming", { scroll: false });
  });

  it("asks for the MoM and a project before creating a Pre ECM", async () => {
    render(<EcmListPage initialList={EcmListId.PreUpcoming} />);
    fireEvent.click(await screen.findByRole("button", { name: /Create Pre ECM/ }));
    const dialog = screen.getByRole("dialog", { name: "Create Pre ECM" });
    await within(dialog).findByText("Biodiversity Park");
    fireEvent.click(within(dialog).getByRole("button", { name: /Create Pre ECM/ }));
    expect(within(dialog).getByText("Upload the Minutes of Meeting (PDF or DOCX).")).toBeTruthy();
    expect(within(dialog).getByText("Tick at least one project for the Pre ECM.")).toBeTruthy();
    expect(mocks.createEcmMeeting).not.toHaveBeenCalled();
  });

  it("hides Create for a Director and opens a read-only meeting", async () => {
    mocks.role = EcmRole.Viewer;
    render(<EcmListPage initialList={EcmListId.PreUpcoming} />);
    fireEvent.click(await screen.findByRole("button", { name: "Open 1st Pre ECM" }));
    const dialog = await screen.findByRole("dialog", { name: "1st Pre ECM" });
    expect(await within(dialog).findByText("Biodiversity Park")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Create Pre ECM/ })).toBeNull();
    expect(within(dialog).queryByRole("button", { name: /Change status/ })).toBeNull();
    expect(within(dialog).queryByRole("button", { name: /Record decision/ })).toBeNull();
  });

  it("lets the AD open the decision form, and blocks Save before the meeting date", async () => {
    mocks.role = EcmRole.Ad;
    mocks.getEcmMeeting.mockResolvedValue(detail({ meetingDateReached: false }));
    render(<EcmListPage initialList={EcmListId.PreUpcoming} />);
    fireEvent.click(await screen.findByRole("button", { name: "Open 1st Pre ECM" }));
    fireEvent.click(await screen.findByRole("button", { name: /Record decision/ }));
    const form = screen.getByRole("dialog", { name: "Record the Pre ECM decision" });
    expect(within(form).getByText(/can be saved on or after/)).toBeTruthy();
    expect((within(form).getByRole("button", { name: /Save decision/ }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("searches on the server by project or GS No. for a DD", async () => {
    render(<EcmListPage initialList={EcmListId.PreUpcoming} />);
    await screen.findByText("1st Pre ECM");
    fireEvent.change(screen.getByRole("searchbox", { name: "Search the Pre ECMs" }), { target: { value: "2974" } });
    await waitFor(() => expect(mocks.getEcmMeetings).toHaveBeenCalledWith("pre", EcmRole.Dd, "2974"));
  });

  it("shows the server message when the API is missing", async () => {
    mocks.getEcmMeetings.mockRejectedValue(new Error("The ECM service is not available on this server yet."));
    render(<EcmListPage initialList={EcmListId.Upcoming} />);
    expect(await screen.findByText("The ECM service is not available on this server yet.")).toBeTruthy();
  });
});
