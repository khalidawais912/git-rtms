import { beforeEach, describe, expect, it, vi } from "vitest";
import { EcmDecision, EcmKind, EcmRole, EcmStatus, SneType } from "./enums";
import { changeEcmStatus, createEcmMeeting, getEcmMeetings, saveEcmDecision, savePreEcmDecision } from "./services";

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn() }));
vi.mock("@/services/client", () => ({ default: api }));

const ok = (data: unknown = {}) => Promise.resolve({ data: { responseCode: 200, responseMessage: "OK", data } });

describe("ecm services", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockImplementation(() => ok({ items: [] }));
    api.post.mockImplementation(() => ok({ id: 5 }));
  });

  it("calls the AD list for an AD and the DD list for others", async () => {
    await getEcmMeetings(EcmKind.Pre, EcmRole.Ad);
    expect(api.get).toHaveBeenLastCalledWith("/api/pre-ecm/ad");
    await getEcmMeetings(EcmKind.Ecm, EcmRole.Dd, "park", EcmStatus.InProgress);
    expect(api.get).toHaveBeenLastCalledWith("/api/ecm", { params: { search: "park", status: 1 } });
  });

  it("creates with FormData and one pcivIds field per project", async () => {
    const mom = new File(["x"], "mom.pdf");
    const id = await createEcmMeeting(EcmKind.Pre, { name: " Pre ", number: "P-1", date: "2026-12-21", remarks: "", projectIds: [238, 239], minutes: mom });
    expect(id).toBe(5);
    const [url, form] = api.post.mock.calls[0];
    expect(url).toBe("/api/pre-ecm");
    expect((form as FormData).getAll("pcivIds")).toEqual(["238", "239"]);
    expect((form as FormData).get("name")).toBe("Pre");
    expect((form as FormData).get("mom")).toBeInstanceOf(File);
    expect((form as FormData).has("remarks")).toBe(false);
  });

  it("sends the reschedule body as JSON", async () => {
    await changeEcmStatus(EcmKind.Ecm, 9, { status: EcmStatus.Rescheduled, nextDate: "2026-12-22", rescheduleReason: "DG away" });
    expect(api.post).toHaveBeenCalledWith("/api/ecm/9/status", { status: 2, nextDate: "2026-12-22", rescheduleReason: "DG away" });
  });

  it("sends the Pre ECM decision as JSON", async () => {
    await savePreEcmDecision(4, 238, { status: EcmDecision.Deferred, remarks: "Bring it again", deferralReason: "Cost missing" });
    expect(api.post).toHaveBeenCalledWith("/api/pre-ecm/4/projects/238/decision", { status: 2, remarks: "Bring it again", deferralReason: "Cost missing" });
  });

  it("sends the ECM decision with indexed SNE fields", async () => {
    const file = new File(["x"], "a.pdf");
    await saveEcmDecision(9, 238, {
      status: EcmDecision.Cleared,
      decision: "Both approved",
      remarks: "ok",
      isSneRequired: true,
      sneType: SneType.Both,
      posts: [{ row: { postName: "Clerk", demandedQuantity: 1, recommendedQuantity: 1, monthly: 50000, yearly: 600000 }, file }],
      costHeads: [{ row: { headName: "Utilities", demandedCost: 0.8, recommendedCost: 0.5, monthly: 40000, yearly: 480000 }, file }],
    });
    const [url, form] = api.post.mock.calls[0] as [string, FormData];
    expect(url).toBe("/api/ecm/9/projects/238/decision");
    expect(form.get("isSneRequired")).toBe("true");
    expect(form.get("sneType")).toBe("3");
    expect(form.get("posts[0].postName")).toBe("Clerk");
    expect(form.get("costHeads[0].recommendedCost")).toBe("0.5");
    expect(form.get("costHeads[0].attachment")).toBeInstanceOf(File);
  });

  it("does not send SNE fields when SNE is No", async () => {
    await saveEcmDecision(9, 238, { status: EcmDecision.Cleared, decision: "ok", remarks: "ok", isSneRequired: false, posts: [], costHeads: [] });
    const form = api.post.mock.calls[0][1] as FormData;
    expect(form.get("isSneRequired")).toBe("false");
    expect(form.has("sneType")).toBe(false);
  });

  it("shows the server message on a 409 business error", async () => {
    api.post.mockImplementation(() => Promise.resolve({ data: { responseCode: 409, responseMessage: "Number already used.", data: null } }));
    await expect(createEcmMeeting(EcmKind.Ecm, { name: "a", number: "b", date: "2026-12-21", remarks: "", projectIds: [] })).rejects.toThrow("Number already used.");
  });
});
