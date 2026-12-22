import { beforeEach, describe, expect, it, vi } from "vitest";
import { toMeetingProject, toPreEcmForm } from "./adapters";
import { PreEcmFormSlot } from "./enums";
import { getPreEcmForm, removePreEcmFormFile, savePreEcmFormDates, setPreEcmFormReady, uploadPreEcmFormFile } from "./services";

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock("@/services/client", () => ({ default: api }));

const FORM = {
  preEcmId: 12,
  pcivId: 358,
  projectName: "CCTV Cameras",
  decisionStatus: 0,
  efoas: { submissionDate: "2026-12-01T00:00:00", approvalDate: null, issuanceDate: null },
  letters: [
    {
      slot: 1,
      label: "Reminder 1st letter",
      date: "2026-12-05T00:00:00",
      file: { slot: 1, filePath: "/upload/a/1.pdf", originalFileName: "reminder-1.pdf", fileExtension: ".pdf", fileSizeBytes: 307200, uploadedByName: "Ada AD" },
    },
    { slot: 2, label: "Reminder 2nd letter", date: null, file: null },
  ],
  documents: [{ slot: 6, label: "Presentation", file: null }],
  filledCount: 3,
  totalFields: 15,
  missingCount: 12,
  isComplete: false,
  isReady: false,
  canEdit: true,
  canMarkReady: false,
  canRecordDecision: false,
};

const ok = (data: unknown) => Promise.resolve({ data: { responseCode: 200, responseMessage: "Success", data } });

describe("pre ecm form", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    [api.get, api.post, api.put, api.delete].forEach((m) => m.mockImplementation(() => ok(FORM)));
  });

  it("reads the form with its dates, files and counts", () => {
    const form = toPreEcmForm(FORM);
    expect(form).toMatchObject({ filled: 3, total: 15, missing: 12, ready: false, canEdit: true, canMarkReady: false });
    expect(form.efoas).toEqual({ submission: "2026-12-01", approval: undefined, issuance: undefined });
    expect(form.letters[0]).toMatchObject({ slot: 1, date: "2026-12-05", file: { path: "/upload/a/1.pdf", name: "reminder-1.pdf", extension: "PDF", sizeBytes: 307200 } });
    expect(form.letters[1].file).toBeUndefined();
    expect(form.documents[0]).toMatchObject({ slot: 6, label: "Presentation", file: undefined });
  });

  it("reads the form flags on a meeting project", () => {
    const p = toMeetingProject({ pcivId: 358, formFilledCount: 15, formTotalFields: 15, formMissingCount: 0, formComplete: true, formReady: true, canEditForm: true, canMarkReady: false });
    expect(p.form).toEqual({ filled: 15, total: 15, missing: 0, complete: true, ready: true, canEdit: true, canMarkReady: false });
    expect(toMeetingProject({ pcivId: 1 }).form).toBeUndefined();
  });

  it("calls every form route", async () => {
    await getPreEcmForm(12, 358);
    expect(api.get).toHaveBeenCalledWith("/api/pre-ecm/12/projects/358/form");

    await savePreEcmFormDates(12, 358, { efoas: { submission: "2026-12-01" }, letters: { [PreEcmFormSlot.Reminder2]: "2026-12-07" } });
    expect(api.put).toHaveBeenCalledWith("/api/pre-ecm/12/projects/358/form/dates", {
      efoasSubmissionDate: "2026-12-01",
      efoasApprovalDate: null,
      efoasIssuanceDate: null,
      reminder1Date: null,
      reminder2Date: "2026-12-07",
      reminder3Date: null,
      firstLetterToPndDate: null,
      secondLetterToPndDate: null,
    });

    await uploadPreEcmFormFile(12, 358, PreEcmFormSlot.WorkingPaper, new File(["x"], "wp.pdf"));
    const [url, body] = api.post.mock.calls[0];
    expect(url).toBe("/api/pre-ecm/12/projects/358/form/files/7");
    expect((body as FormData).get("file")).toBeInstanceOf(File);

    await removePreEcmFormFile(12, 358, PreEcmFormSlot.Reminder1);
    expect(api.delete).toHaveBeenCalledWith("/api/pre-ecm/12/projects/358/form/files/1");

    const form = await setPreEcmFormReady(12, 358, true);
    expect(api.post).toHaveBeenLastCalledWith("/api/pre-ecm/12/projects/358/form/ready", { isReady: true });
    expect(form.missing).toBe(12);
  });

  it("surfaces the server message when the form is not complete", async () => {
    api.post.mockImplementation(() => Promise.resolve({ data: { responseCode: 400, responseMessage: "All 15 fields are required.", data: null } }));
    await expect(setPreEcmFormReady(12, 358, true)).rejects.toThrow("All 15 fields are required.");
  });
});
