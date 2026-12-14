import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PCIV_ACTION, PcivInboxReport, PcivReportTrail } from "@/features/pciv";
import ProformaHistoryView from "./ProformaHistoryView";

const row = {
  pcivId: 9,
  gsNo: "2025-26/3084",
  projectName: "Filtration Plant",
  intiallyUser: "Human Rights Department",
  status: 2,
  submittedDate: "2026-11-18T10:29:00",
} as PcivInboxReport;

const step = (id: number, action: number, from: number, to: number, pdf: string | null = null): PcivReportTrail => ({
  id,
  pcIv_id: 9,
  mark_From: from,
  mark_to: to,
  remarks: id === 1 ? "Submitted for review." : null,
  mark_date: "2026-11-18T10:29:00",
  pciv_pdf_path: pdf,
  status: 2,
  from_status: 1,
  action,
  actor_role: "Administrative Department",
});

const names: Record<number, string> = { 1: "Human Rights Department", 2: "Deputy Director Evaluation II", 7: "Me" };
const userName = (id: number) => names[id];

describe("ProformaHistoryView", () => {
  it("shows who holds it, the project details and numbered steps", () => {
    const onPdf = vi.fn();
    render(
      <ProformaHistoryView
        row={row}
        view={{ pcivId: 9, status: 2, statusName: "Submitted", withUser: "Secretary HR", canEdit: false, buttons: [], note: null }}
        history={[{ ...step(2, PCIV_ACTION.FORWARD, 7, 2), mark_date: "2026-11-30T09:30:00" }, step(1, PCIV_ACTION.SUBMIT, 1, 2, "a.pdf")]}
        userId={7}
        userName={userName}
        onPdf={onPdf}
      />,
    );
    expect(screen.getByText("Currently with")).toBeTruthy();
    expect(screen.getAllByText("Secretary HR", { exact: false }).length).toBe(2);
    expect(screen.getByText(/2 steps · 0 referbacks/)).toBeTruthy();
    expect(screen.getByText("Response Submitted")).toBeTruthy();
    expect(screen.getByText("Submitted", { selector: "span[data-tone]" })).toBeTruthy();
    expect(screen.getByText("Submitted for review.")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByRole("listitem")[0].textContent).toContain("Submitted");
    fireEvent.click(screen.getByRole("button", { name: /View PDF/ }));
    expect(onPdf).toHaveBeenCalledWith("a.pdf");
  });

  it("falls back to the status when no one holds it, and hides Response if I never acted", () => {
    render(<ProformaHistoryView row={row} history={[]} userId={7} userName={userName} onPdf={vi.fn()} />);
    expect(screen.getAllByText("Submitted").length).toBeGreaterThan(0);
    expect(screen.queryByText("Currently with")).toBeNull();
    expect(screen.queryByText("Response Submitted")).toBeNull();
    expect(screen.getByText("No history yet.")).toBeTruthy();
  });
});
