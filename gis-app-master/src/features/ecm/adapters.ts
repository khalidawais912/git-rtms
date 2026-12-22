import { ECM_COUNT_KEY, ECM_DECISION_LABEL, ECM_STATUS_LABEL, ECM_STATUSES, PRE_ECM_FORM_FIELDS, SNE_TYPE_LABEL } from "./constants";
import { EcmDecision, EcmStatus, PreEcmFormSlot, SneType } from "./enums";
import {
  EcmList,
  EcmMeeting,
  EcmMeetingDetail,
  EcmMeetingProject,
  EcmProject,
  EcmStatusCounts,
  PreEcmForm,
  PreEcmFormFile,
  PreEcmFormItem,
  PreEcmFormSummary,
  RawRecord,
  SneCostHead,
  SnePost,
} from "./types";

const isRecord = (v: unknown): v is RawRecord => !!v && typeof v === "object" && !Array.isArray(v);

const pick = (o: RawRecord | undefined, ...keys: string[]): unknown => {
  if (!o) return undefined;
  const lower = new Map(Object.keys(o).map((k) => [k.toLowerCase(), k]));
  for (const key of keys) {
    const real = lower.get(key.toLowerCase());
    if (real !== undefined && o[real] !== null && o[real] !== undefined && o[real] !== "") return o[real];
  }
  return undefined;
};

const text = (v: unknown) => (v === null || v === undefined ? "" : String(v).trim());
const optional = (v: unknown) => text(v) || undefined;
const num = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(text(v));
  return Number.isFinite(n) ? n : 0;
};
const optionalNum = (v: unknown) => (v === undefined || v === null || v === "" || !Number.isFinite(Number(v)) ? undefined : Number(v));
const filePath = (v: unknown) => (isRecord(v) ? optional(pick(v, "filePath", "path", "url")) : optional(v));
const flag = (v: unknown) => v === true || text(v).toLowerCase() === "true";
const records = (v: unknown): RawRecord[] => (Array.isArray(v) ? v.filter(isRecord) : []);

const itemsOf = (data: unknown): RawRecord[] => {
  if (Array.isArray(data)) return records(data);
  if (isRecord(data)) return records(pick(data, "items", "rows", "data"));
  return [];
};

const toStatus = (v: unknown): EcmStatus => {
  const n = num(v);
  return ECM_STATUSES.includes(n) ? n : EcmStatus.InProgress;
};

const toDecision = (v: unknown): EcmDecision => {
  const n = num(v);
  return n === EcmDecision.Cleared || n === EcmDecision.Deferred ? n : EcmDecision.Pending;
};

const toSneType = (v: unknown): SneType | undefined => {
  const n = num(v);
  return n === SneType.Posts || n === SneType.Cost || n === SneType.Both ? n : undefined;
};

const toPost = (o: RawRecord): SnePost => ({
  postName: text(pick(o, "postName", "name")),
  demandedQuantity: num(pick(o, "demandedQuantity")),
  recommendedQuantity: num(pick(o, "recommendedQuantity")),
  monthly: num(pick(o, "monthly")),
  yearly: num(pick(o, "yearly")),
  attachment: filePath(pick(o, "attachment", "attachmentPath")),
});

const toCostHead = (o: RawRecord): SneCostHead => ({
  headName: text(pick(o, "headName", "name")),
  demandedCost: num(pick(o, "demandedCost")),
  recommendedCost: num(pick(o, "recommendedCost")),
  monthly: num(pick(o, "monthly")),
  yearly: num(pick(o, "yearly")),
  attachment: filePath(pick(o, "attachment", "attachmentPath")),
});

const toFormSummary = (o: RawRecord, prefix: "" | "form"): PreEcmFormSummary => {
  const key = (name: string) => (prefix ? prefix + name[0].toUpperCase() + name.slice(1) : name);
  const total = num(pick(o, key("totalFields"))) || PRE_ECM_FORM_FIELDS;
  const filled = num(pick(o, key("filledCount")));
  return {
    filled,
    total,
    missing: optionalNum(pick(o, key("missingCount"))) ?? Math.max(0, total - filled),
    complete: flag(pick(o, prefix ? "formComplete" : "isComplete")),
    ready: flag(pick(o, prefix ? "formReady" : "isReady")),
    canEdit: flag(pick(o, prefix ? "canEditForm" : "canEdit")),
    canMarkReady: flag(pick(o, "canMarkReady")),
  };
};

const toSlot = (v: unknown): PreEcmFormSlot => num(v) as PreEcmFormSlot;

const toFormFile = (v: unknown): PreEcmFormFile | undefined => {
  if (!isRecord(v)) return undefined;
  const path = filePath(v);
  if (!path) return undefined;
  return {
    slot: toSlot(pick(v, "slot")),
    path,
    name: text(pick(v, "originalFileName")) || path.split("/").pop() || "File",
    extension: text(pick(v, "fileExtension")).replace(".", "").toUpperCase() || (path.split(".").pop() ?? "").toUpperCase(),
    sizeBytes: num(pick(v, "fileSizeBytes")),
    uploadedBy: optional(pick(v, "uploadedByName")),
    uploadedAt: optional(pick(v, "uploadedAt")),
  };
};

const toFormItem = (o: RawRecord): PreEcmFormItem => ({
  slot: toSlot(pick(o, "slot")),
  label: text(pick(o, "label")),
  date: optional(pick(o, "date"))?.slice(0, 10),
  file: toFormFile(pick(o, "file")),
});

export const toPreEcmForm = (data: unknown): PreEcmForm => {
  const o = isRecord(data) ? data : {};
  const efoas = isRecord(pick(o, "efoas")) ? (pick(o, "efoas") as RawRecord) : {};
  const day = (v: unknown) => optional(v)?.slice(0, 10);
  return {
    ...toFormSummary(o, ""),
    preEcmId: num(pick(o, "preEcmId")),
    pcivId: num(pick(o, "pcivId")),
    projectName: text(pick(o, "projectName")),
    decision: toDecision(pick(o, "decisionStatus")),
    efoas: { submission: day(pick(efoas, "submissionDate")), approval: day(pick(efoas, "approvalDate")), issuance: day(pick(efoas, "issuanceDate")) },
    letters: records(pick(o, "letters")).map(toFormItem),
    documents: records(pick(o, "documents")).map(toFormItem),
    readyBy: optional(pick(o, "readyByName")),
    readyAt: optional(pick(o, "readyAt")),
    canRecordDecision: flag(pick(o, "canRecordDecision")),
  };
};

export const toMeetingProject = (o: RawRecord): EcmMeetingProject => {
  const decision = toDecision(pick(o, "decisionStatus", "status"));
  const sneType = toSneType(pick(o, "sneType"));
  return {
    pcivId: num(pick(o, "pcivId", "id")),
    name: text(pick(o, "projectName", "name")) || "Untitled project",
    gsNo: optional(pick(o, "gsNo")),
    department: optional(pick(o, "departmentName", "department")),
    type: optional(pick(o, "type")),
    sneLabel: optional(pick(o, "projectSneLabel", "sneLabel")),
    cost: optionalNum(pick(o, "cost")),
    reviewedBy: optional(pick(o, "reviewedByAdName")),
    decision,
    decisionLabel: text(pick(o, "decisionStatusLabel")) || ECM_DECISION_LABEL[decision],
    markingComplete: flag(pick(o, "markingComplete")),
    remarks: optional(pick(o, "remarks")),
    deferralReason: optional(pick(o, "deferralReason")),
    canRecordDecision: flag(pick(o, "canRecordDecision")),
    decisionText: optional(pick(o, "decision")),
    deferredAttachment: filePath(pick(o, "deferredAttachment")),
    isSneRequired: pick(o, "isSneRequired") === undefined ? undefined : flag(pick(o, "isSneRequired")),
    sneType,
    sneTypeLabel: text(pick(o, "sneTypeLabel")) || (sneType ? SNE_TYPE_LABEL[sneType] : undefined),
    posts: records(pick(o, "posts")).map(toPost),
    costHeads: records(pick(o, "costHeads")).map(toCostHead),
    form: pick(o, "formTotalFields") === undefined ? undefined : toFormSummary(o, "form"),
  };
};

export const toMeeting = (o: RawRecord): EcmMeeting => {
  const status = toStatus(pick(o, "overallStatus", "status"));
  const projectRows = records(pick(o, "projects"));
  const projects = num(pick(o, "projectCount")) || projectRows.length;
  const cleared = optionalNum(pick(o, "clearedCount"));
  const deferred = optionalNum(pick(o, "deferredCount"));
  const decisions = projectRows.map((p) => toDecision(pick(p, "decisionStatus")));
  return {
    id: num(pick(o, "id", "preEcmId", "ecmId")),
    name: text(pick(o, "name")),
    number: text(pick(o, "number")),
    date: text(pick(o, "date")),
    status,
    statusLabel: text(pick(o, "overallStatusLabel")) || ECM_STATUS_LABEL[status],
    remarks: optional(pick(o, "remarks")),
    rescheduleReason: optional(pick(o, "rescheduleReason")),
    projects,
    marked: optionalNum(pick(o, "markedCount")) ?? decisions.filter((d) => d !== EcmDecision.Pending).length,
    pending: optionalNum(pick(o, "pendingCount")) ?? decisions.filter((d) => d === EcmDecision.Pending).length,
    cleared: cleared ?? decisions.filter((d) => d === EcmDecision.Cleared).length,
    deferred: deferred ?? decisions.filter((d) => d === EcmDecision.Deferred).length,
    hasMom: flag(pick(o, "hasMom")) || !!filePath(pick(o, "mom")),
    createdBy: optional(pick(o, "createdByName")),
    projectNames: projectRows.flatMap((p) => [text(pick(p, "projectName", "name")), text(pick(p, "gsNo"))]).filter(Boolean),
  };
};

export const toMeetingDetail = (data: unknown): EcmMeetingDetail => {
  const o = isRecord(data) ? data : {};
  return {
    ...toMeeting(o),
    mom: filePath(pick(o, "mom")),
    allProjectsMarked: flag(pick(o, "allProjectsMarked")),
    canEdit: flag(pick(o, "canEdit")),
    canChangeStatus: flag(pick(o, "canChangeStatus")),
    canMarkCleared: flag(pick(o, "canMarkCleared")),
    meetingDateReached: flag(pick(o, "meetingDateReached")),
    projectRows: records(pick(o, "projects")).map(toMeetingProject),
  };
};

const toCounts = (v: unknown): EcmStatusCounts | undefined => {
  if (!isRecord(v)) return undefined;
  const counts = { all: num(pick(v, "all")) } as EcmStatusCounts;
  ECM_STATUSES.forEach((s) => (counts[s] = num(pick(v, ECM_COUNT_KEY[s]))));
  return counts;
};

export const toMeetingList = (data: unknown): EcmList => ({
  rows: itemsOf(data).map(toMeeting),
  counts: isRecord(data) ? toCounts(pick(data, "statusCounts")) : undefined,
});

export const toEligible = (data: unknown): EcmProject[] =>
  itemsOf(data).map((o) => ({
    id: num(pick(o, "pcivId", "id")),
    name: text(pick(o, "projectName", "name")) || "Untitled project",
    gsNo: optional(pick(o, "gsNo")),
    department: optional(pick(o, "departmentName", "department")),
    cost: optionalNum(pick(o, "cost")),
    sneLabel: optional(pick(o, "sneLabel")),
    type: optional(pick(o, "type")),
    added: flag(pick(o, "alreadyOnThisEcm")),
    statusLabel: optional(pick(o, "statusLabel")),
  }));

export const toCreatedId = (data: unknown) => (isRecord(data) ? num(pick(data, "id", "preEcmId", "ecmId")) : 0);
