import { describe, expect, it } from "vitest";
import { toButtons, toDetail, toList, toPdfPath, toSteps } from "./adapters";
import { MethodologyAction, MethodologyTab } from "./enums";

describe("methodology adapters", () => {
  it("reads a list with tab counts", () => {
    const list = toList({
      items: [
        {
          id: 4,
          pcivId: 123,
          gsNo: "2018-19/2210",
          projectName: "Cattle Markets",
          status: 2,
          holder: { userId: 28, name: "Jamal Nasir", designation: "Deputy Director" },
          createdBy: { userId: 7, name: "Aroos Munir", designation: "Assistant Director" },
          submittedAt: "2026-12-10T14:00:00",
        },
      ],
      counts: { submittedByAd: 1, SubmittedToDirector: 2, issued: 0, all: 3 },
    });
    expect(list.rows[0]).toMatchObject({
      id: 4,
      pcivId: 123,
      statusName: "Submitted by AD",
      holder: { userId: 28, name: "Jamal Nasir" },
      createdBy: { name: "Aroos Munir", designation: "Assistant Director" },
    });
    expect(list.counts).toEqual({
      [MethodologyTab.SubmittedByAd]: 1,
      [MethodologyTab.SubmittedToDirector]: 2,
      [MethodologyTab.Issued]: 0,
      [MethodologyTab.All]: 3,
    });
  });

  it("reads a plain array and flat officer fields", () => {
    const { rows } = toList([{ methodologyId: 9, projectName: "Road", status: 9, createdByName: "Saima Rafique", districtName: "Rajanpur" }]);
    expect(rows[0]).toMatchObject({ id: 9, statusName: "Issued", createdBy: { name: "Saima Rafique" }, district: "Rajanpur" });
  });

  it("reads the detail text", () => {
    expect(toDetail({ id: 1, methodologyTextValue: "# Draft", evaluationProjectId: null }).methodologyTextValue).toBe("# Draft");
  });

  it("reads buttons from actions or from plain keys", () => {
    const fromActions = toButtons({
      status: 2,
      statusName: "Submitted by AD",
      actions: [
        { key: "forward", label: "Forward", enabled: true },
        { key: "refer-back", label: "Refer back", enabled: false, disabledReason: "Not yours" },
      ],
    });
    expect(fromActions.buttons).toEqual([
      { action: MethodologyAction.Forward, label: "Forward", enabled: true, disabledReason: undefined },
      { action: MethodologyAction.ReferBack, label: "Refer back", enabled: false, disabledReason: "Not yours" },
    ]);
    expect(toButtons({ buttons: ["approve", "referBack", "unknown"] }).buttons.map((b) => b.action)).toEqual([
      MethodologyAction.Approve,
      MethodologyAction.ReferBack,
    ]);
  });

  it("reads history steps", () => {
    const [step] = toSteps([
      {
        id: 1,
        from: { name: "Aroos Munir", designation: "Assistant Director" },
        toName: "Jamal Nasir",
        remarks: "Seen",
        markDate: "2026-12-10T14:00:00",
        pdfPath: "/upload/m.pdf",
      },
    ]);
    expect(step).toMatchObject({ from: "Aroos Munir (Assistant Director)", to: "Jamal Nasir", remarks: "Seen", pdfPath: "/upload/m.pdf" });
  });

  it("reads the preview PDF path", () => {
    expect(toPdfPath("/upload/a.pdf")).toBe("/upload/a.pdf");
    expect(toPdfPath({ pdfPath: "/upload/b.pdf" })).toBe("/upload/b.pdf");
    expect(toPdfPath(null)).toBeUndefined();
  });

  it("reads the dev list title and the history steps object", () => {
    const list = toList({ items: [{ id: 4, pcivId: 358, projectTitle: "CCTV Cameras", officerName: "Deputy Director Evaluation", officerRole: "Deputy Director DGME", status: 2 }] });
    expect(list.rows[0].projectName).toBe("CCTV Cameras");
    const steps = toSteps({
      methodologyId: 4,
      steps: [{ trailId: 16, actionLabel: "Submitted", from: { name: "Rana Umar Shafiq", role: "Assistant Director DGME" }, to: { name: "Deputy Director Evaluation" }, at: "2026-12-18T10:57:59" }],
    });
    expect(steps).toHaveLength(1);
    expect(steps[0]).toMatchObject({ id: "16", action: "Submitted", date: "2026-12-18T10:57:59" });
  });
});
