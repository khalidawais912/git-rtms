import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MethodologyTab } from "../enums";
import MethodologyList from "./MethodologyList";

const mocks = vi.hoisted(() => ({
  getMethodologies: vi.fn(),
  getMethodology: vi.fn(),
  getMethodologyButtons: vi.fn(),
  getMethodologyHistory: vi.fn(),
  getMethodologyForwardTargets: vi.fn(),
  getMethodologyDocuments: vi.fn(),
  getMethodologyPdf: vi.fn(),
  pressMethodologyAction: vi.fn(),
  replace: vi.fn(),
  router: { replace: vi.fn(), push: vi.fn() },
}));

vi.mock("../services", () => ({
  ...mocks,
  methodologyErrorText: () => "Something went wrong.",
  methodologyErrorCode: () => undefined,
}));
vi.mock("next/navigation", () => ({ useRouter: () => mocks.router }));
vi.mock("@/hooks/useUserInfo", () => ({ default: () => ({ userId: 28, role: "Deputy Director" }) }));
vi.mock("@/components/RemarksEditor/RemarksEditor", () => ({
  default: ({ onChange }: { onChange: (v: string) => void }) => (
    <textarea aria-label="Description" onChange={(e) => onChange(e.target.value)} />
  ),
}));

const row = (id: number, holder: number, status = 2) => ({
  id,
  pcivId: 100 + id,
  gsNo: `GS-${id}`,
  projectName: `Project ${id}`,
  status,
  statusName: "Submitted by AD",
  holder: { userId: holder, name: "Jamal Nasir", designation: "Deputy Director" },
  createdBy: { name: "Aroos Munir", designation: "Assistant Director" },
  submittedAt: "2026-12-10T14:00:00",
});

describe("MethodologyList", () => {
  beforeEach(() => {
    Object.values(mocks).forEach((m) => typeof m === "function" && m.mockReset());
    mocks.getMethodologies.mockResolvedValue({
      rows: [row(1, 28), row(2, 99)],
      counts: { [MethodologyTab.SubmittedByAd]: 2, [MethodologyTab.Issued]: 5 },
    });
    mocks.getMethodology.mockImplementation(async (id: number) => ({ ...row(id, 28), methodologyTextValue: "# Plan\n\nSurvey 40 sites." }));
    mocks.getMethodologyButtons.mockResolvedValue({
      statusName: "Submitted by AD",
      canEdit: false,
      buttons: [
        { action: "forward", label: "Forward", enabled: true },
        { action: "referBack", label: "Refer back", enabled: true },
      ],
    });
    mocks.getMethodologyHistory.mockResolvedValue([]);
    mocks.getMethodologyForwardTargets.mockResolvedValue([
      { userId: 5, name: "Director Evaluation-I", designation: "Director" },
      { userId: 6, name: "Director Evaluation-II", designation: "Director" },
    ]);
    mocks.getMethodologyDocuments.mockResolvedValue([]);
    mocks.pressMethodologyAction.mockResolvedValue({ statusName: "Submitted to Director" });
  });

  it("shows the tabs with counts and the cards, and opens the first one waiting for me", async () => {
    render(<MethodologyList />);
    expect(await screen.findByRole("tab", { name: /Submitted by \(AD\)\s*2/ })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Issued\s*5/ })).toBeTruthy();
    expect(mocks.getMethodologies).toHaveBeenCalledWith(MethodologyTab.SubmittedByAd);

    const drawer = await screen.findByRole("dialog", { name: /Comment · GS No. GS-1/ });
    expect(await within(drawer).findByRole("button", { name: "Comment" })).toBeTruthy();
    expect(within(drawer).queryByRole("button", { name: "Methodology" })).toBeNull();
    expect(within(drawer).queryByText("Survey 40 sites.")).toBeNull();
    expect(screen.getAllByRole("button", { name: /Comment/ }).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /View History/ })).toBeTruthy();
  });

  it("forwards to the chosen director, or refers back with remarks", async () => {
    render(<MethodologyList />);
    const drawer = await screen.findByRole("dialog", { name: /Comment/ });
    const send = await within(drawer).findByRole("button", { name: "Forward" });
    expect((send as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(within(drawer).getByRole("combobox", { name: "Select Director" }), { target: { value: "6" } });
    fireEvent.change(within(drawer).getByRole("textbox", { name: "Description" }), { target: { value: "Seen" } });
    fireEvent.click(within(drawer).getByRole("button", { name: "Forward" }));
    expect(mocks.pressMethodologyAction).toHaveBeenCalledWith(1, "forward", { remarks: "Seen", toUserId: 6 });
  });

  it("asks for remarks before a refer back", async () => {
    render(<MethodologyList />);
    const drawer = await screen.findByRole("dialog", { name: /Comment/ });
    fireEvent.click(await within(drawer).findByRole("checkbox"));
    fireEvent.click(within(drawer).getByRole("button", { name: "Refer back" }));
    expect(within(drawer).getByText("Remarks are required to refer back.")).toBeTruthy();
    expect(mocks.pressMethodologyAction).not.toHaveBeenCalled();
  });
});
