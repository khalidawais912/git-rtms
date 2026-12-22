import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EcmDecision } from "../enums";
import { PreEcmForm } from "../types";
import PreEcmFormDialog from "./PreEcmFormDialog";

const svc = vi.hoisted(() => ({
  getPreEcmForm: vi.fn(),
  savePreEcmFormDates: vi.fn(),
  uploadPreEcmFormFile: vi.fn(),
  removePreEcmFormFile: vi.fn(),
  setPreEcmFormReady: vi.fn(),
}));
vi.mock("../services", () => ({ ...svc, ecmErrorText: (e: Error) => e.message }));
vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const form = (over: Partial<PreEcmForm> = {}): PreEcmForm => ({
  preEcmId: 12,
  pcivId: 358,
  projectName: "CCTV",
  decision: EcmDecision.Pending,
  efoas: {},
  letters: [{ slot: 1, label: "Reminder 1st letter" }],
  documents: [{ slot: 6, label: "Presentation" }],
  filled: 0,
  total: 15,
  missing: 15,
  complete: false,
  ready: false,
  canEdit: true,
  canMarkReady: false,
  canRecordDecision: false,
  ...over,
});

const project = { pcivId: 358, name: "CCTV", decision: EcmDecision.Pending, decisionLabel: "Pending", markingComplete: false, canRecordDecision: false, posts: [], costHeads: [] };

describe("PreEcmFormDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    svc.getPreEcmForm.mockResolvedValue(form());
    svc.savePreEcmFormDates.mockResolvedValue(form({ efoas: { submission: "2026-12-01" }, filled: 1, missing: 14 }));
  });

  it("saves changed dates before moving to the next step", async () => {
    render(<PreEcmFormDialog meetingId={12} project={project} onClose={vi.fn()} onChanged={vi.fn()} />);
    const input = await screen.findByLabelText("eFOAS submission date");
    fireEvent.change(input, { target: { value: "2026-12-01" } });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(svc.savePreEcmFormDates).toHaveBeenCalledWith(12, 358, { efoas: { submission: "2026-12-01" }, letters: { 1: "" } }));
    expect(await screen.findByLabelText("Reminder 1st letter date")).toBeInTheDocument();
    expect(screen.getByText("14 of 15 fields missing")).toBeInTheDocument();
  });

  it("keeps Ready for Pre ECM off until all fields are filled", async () => {
    render(<PreEcmFormDialog meetingId={12} project={project} onClose={vi.fn()} onChanged={vi.fn()} />);
    fireEvent.click(await screen.findByRole("button", { name: /Documents/ }));
    expect(await screen.findByRole("button", { name: /Ready for Pre ECM/ })).toBeDisabled();
  });

  it("shows a read-only form without upload buttons", async () => {
    svc.getPreEcmForm.mockResolvedValue(form({ canEdit: false }));
    render(<PreEcmFormDialog meetingId={12} project={project} onClose={vi.fn()} onChanged={vi.fn()} />);
    expect(await screen.findByLabelText("eFOAS submission date")).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /Documents/ }));
    expect(await screen.findByText("Presentation")).toBeInTheDocument();
    expect(screen.queryByLabelText("Upload Presentation")).toBeNull();
  });
});
