import { describe, expect, it } from "vitest";
import { toEligible, toMeetingDetail, toMeetingList } from "./adapters";
import { EcmDecision, EcmStatus, SneType } from "./enums";

describe("ecm adapters", () => {
  it("reads the ECM list with its status counts", () => {
    const list = toMeetingList({
      statusCounts: { all: 3, inProgress: 2, rescheduled: 0, cancelled: 0, cleared: 1 },
      items: [
        { id: 9, name: "1st ECM", number: "ECM-001", date: "2026-12-21", overallStatus: 4, overallStatusLabel: "Cleared", projectCount: 2, markedCount: 2, pendingCount: 0, clearedCount: 1, deferredCount: 1, hasMom: true },
      ],
    });
    expect(list.counts?.[EcmStatus.InProgress]).toBe(2);
    expect(list.counts?.all).toBe(3);
    expect(list.rows[0]).toMatchObject({ id: 9, status: EcmStatus.Cleared, projects: 2, cleared: 1, deferred: 1, hasMom: true });
  });

  it("reads the AD list that uses preEcmId and its own projects", () => {
    const list = toMeetingList([{ preEcmId: 4, name: "Pre", number: "P-1", date: "2026-12-21", overallStatus: 1, projects: [{ pcivId: 238, decisionStatus: 1 }, { pcivId: 239, decisionStatus: 0 }] }]);
    expect(list.rows[0]).toMatchObject({ id: 4, projects: 2, cleared: 1, deferred: 0 });
  });

  it("reads the detail flags, projects and SNE rows", () => {
    const d = toMeetingDetail({
      id: 9,
      name: "1st ECM",
      number: "ECM-001",
      date: "2026-12-21",
      overallStatus: 1,
      mom: "/upload/ecm/mom.pdf",
      canEdit: true,
      canChangeStatus: true,
      canMarkCleared: false,
      meetingDateReached: true,
      projects: [
        {
          pcivId: 238,
          projectName: "Biodiversity Park",
          gsNo: "2974",
          decisionStatus: 1,
          decisionStatusLabel: "Cleared",
          decision: "Posts approved",
          isSneRequired: true,
          sneType: 1,
          canRecordDecision: false,
          markingComplete: true,
          posts: [{ postName: "Clerk", demandedQuantity: 1, recommendedQuantity: 1, monthly: 50000, yearly: 600000, attachment: "/upload/a.pdf" }],
        },
      ],
    });
    expect(d).toMatchObject({ canEdit: true, canMarkCleared: false, meetingDateReached: true, hasMom: true, mom: "/upload/ecm/mom.pdf" });
    expect(d.projectRows[0]).toMatchObject({ pcivId: 238, decision: EcmDecision.Cleared, sneType: SneType.Posts, sneTypeLabel: "Posts", isSneRequired: true });
    expect(d.projectRows[0].posts[0]).toMatchObject({ postName: "Clerk", yearly: 600000, attachment: "/upload/a.pdf" });
  });

  it("reads the eligible picker and the alreadyOnThisEcm flag", () => {
    const [p] = toEligible({ items: [{ pcivId: 238, projectName: "Park", departmentName: "Forest", cost: 196, sneLabel: "Yes", alreadyOnThisEcm: true }] });
    expect(p).toMatchObject({ id: 238, name: "Park", department: "Forest", cost: 196, added: true });
  });

  it("reads file objects and counts marked projects when the API leaves the counts out", () => {
    const d = toMeetingDetail({
      id: 6,
      overallStatus: 4,
      mom: { filePath: "/upload/ECM/mom.pdf", originalFileName: "mom.pdf" },
      projects: [
        {
          pcivId: 358,
          decisionStatus: 1,
          deferredAttachment: null,
          posts: [{ postName: "Clerk", attachment: { filePath: "/upload/ECM/post.pdf", originalFileName: "post.pdf" } }],
          costHeads: [{ headName: "Utilities", attachment: { filePath: "/upload/ECM/cost.pdf" } }],
        },
      ],
    });
    expect(d.mom).toBe("/upload/ECM/mom.pdf");
    expect(d.hasMom).toBe(true);
    expect(d.marked).toBe(1);
    expect(d.pending).toBe(0);
    expect(d.projectRows[0].posts[0].attachment).toBe("/upload/ECM/post.pdf");
    expect(d.projectRows[0].costHeads[0].attachment).toBe("/upload/ECM/cost.pdf");
    expect(d.projectRows[0].deferredAttachment).toBeUndefined();
  });
});
