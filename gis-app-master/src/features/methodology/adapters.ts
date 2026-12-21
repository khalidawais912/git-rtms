import { ACTION_LABEL, METHODOLOGY_TABS } from "./constants";
import { MethodologyAction, MethodologyStatus, MethodologyTab } from "./enums";
import {
  MethodologyButton,
  MethodologyButtons,
  MethodologyDetail,
  MethodologyList,
  MethodologyPerson,
  MethodologyRow,
  MethodologyStep,
  RawRecord,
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
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : undefined;
};

const STATUS_NAME: Record<MethodologyStatus, string> = {
  [MethodologyStatus.InProgress]: "In Progress",
  [MethodologyStatus.SubmittedToDd]: "Submitted by AD",
  [MethodologyStatus.SubmittedToDirector]: "Submitted to Director",
  [MethodologyStatus.SubmittedToDg]: "Submitted to DG",
  [MethodologyStatus.ApprovedByDg]: "Approved by DG",
  [MethodologyStatus.ReferredBackToAd]: "Referback to AD",
  [MethodologyStatus.ReferredBackToDd]: "Referback by Director",
  [MethodologyStatus.ReferredBackToDirector]: "Referback by DG",
  [MethodologyStatus.Issued]: "Issued",
};

export const statusName = (status: number, name?: string) =>
  text(name) || STATUS_NAME[status as MethodologyStatus] || "–";

export const toPerson = (v: unknown, nameKeys: string[] = [], designationKeys: string[] = [], o?: RawRecord) => {
  if (isRecord(v)) {
    const name = text(pick(v, "name", "fullName", "userName"));
    if (!name) return undefined;
    return { userId: num(pick(v, "userId", "id")), name, designation: text(pick(v, "designation", "role")) } as MethodologyPerson;
  }
  const name = text(pick(o, ...nameKeys));
  return name ? { name, designation: text(pick(o, ...designationKeys)) } : undefined;
};

export const toRow = (o: RawRecord): MethodologyRow => {
  const status = num(pick(o, "status")) ?? 0;
  return {
    id: num(pick(o, "id", "methodologyId")) ?? 0,
    pcivId: num(pick(o, "pcivId", "pcIvId")),
    gsNo: text(pick(o, "gsNo", "gSno")),
    projectName: text(pick(o, "projectName", "projectTitle", "name")) || "Untitled project",
    status,
    statusName: statusName(status, text(pick(o, "statusName"))),
    holder: toPerson(pick(o, "holder"), ["holderName", "withUser"], ["holderDesignation"], o),
    createdBy: toPerson(pick(o, "createdBy"), ["createdByName", "adName", "officerName"], ["createdByDesignation", "adDesignation", "officerRole"], o),
    submittedAt: optional(pick(o, "submittedAt", "submittedDate", "markDate", "updatedAt", "createdAt")),
    pdfPath: optional(pick(o, "pdfPath")),
    district: optional(pick(o, "districtName", "district")),
    sector: optional(pick(o, "sectorName", "sector")),
    sponsor: optional(pick(o, "sponsoringAgencyName", "sponsorDepartment", "sponsor")),
    executing: optional(pick(o, "executingAgencyName", "executingDepartment", "executing")),
  };
};

export const toDetail = (o: RawRecord): MethodologyDetail => ({
  ...toRow(o),
  methodologyTextValue: text(pick(o, "methodologyTextValue", "text")),
  assignedDd: toPerson(pick(o, "assignedDd"), ["assignedDdName"], ["assignedDdDesignation"], o),
  evaluationProjectId: num(pick(o, "evaluationProjectId")),
});

const TAB_KEYS = new Map(METHODOLOGY_TABS.map((t) => [t.id.toLowerCase(), t.id]));

export const toList = (data: unknown): MethodologyList => {
  const o = isRecord(data) ? data : undefined;
  const items = Array.isArray(data) ? data : (pick(o, "items", "rows", "data", "methodologies") as unknown[]) ?? [];
  const rawCounts = pick(o, "counts", "summary");
  const counts: MethodologyList["counts"] = {};
  if (isRecord(rawCounts)) {
    Object.entries(rawCounts).forEach(([k, v]) => {
      const tab = TAB_KEYS.get(k.toLowerCase());
      const n = num(v);
      if (tab && n !== undefined) counts[tab] = n;
    });
    const total = num(pick(rawCounts, "all", "total", "totalCount"));
    if (total !== undefined) counts[MethodologyTab.All] = total;
  }
  return { rows: items.filter(isRecord).map(toRow), counts };
};

const ACTION_KEYS: Record<string, MethodologyAction> = {
  submit: MethodologyAction.Submit,
  forward: MethodologyAction.Forward,
  referback: MethodologyAction.ReferBack,
  approve: MethodologyAction.Approve,
  issue: MethodologyAction.Issue,
};

export const toAction = (key: unknown) => ACTION_KEYS[text(key).toLowerCase().replace(/[^a-z]/g, "")];

export const toButtons = (data: unknown): MethodologyButtons => {
  const o = isRecord(data) ? data : {};
  const fromActions = (pick(o, "actions") as unknown[] | undefined)?.filter(isRecord).flatMap((a): MethodologyButton[] => {
    const action = toAction(pick(a, "key", "action", "name"));
    if (!action) return [];
    const enabled = pick(a, "enabled");
    return [
      {
        action,
        label: text(pick(a, "label")) || ACTION_LABEL[action],
        enabled: enabled === undefined ? true : enabled === true,
        disabledReason: optional(pick(a, "disabledReason")),
      },
    ];
  });
  const fromKeys = ((pick(o, "buttons") as unknown[] | undefined) ?? []).flatMap((b): MethodologyButton[] => {
    const action = isRecord(b) ? toAction(pick(b, "key", "action")) : toAction(b);
    if (!action) return [];
    const record = isRecord(b) ? b : undefined;
    const enabled = pick(record, "enabled");
    return [
      {
        action,
        label: text(pick(record, "label")) || ACTION_LABEL[action],
        enabled: enabled === undefined ? true : enabled === true,
        disabledReason: optional(pick(record, "disabledReason")),
      },
    ];
  });
  const status = num(pick(o, "status"));
  return {
    status,
    statusName: statusName(status ?? 0, text(pick(o, "statusName"))),
    withUser: optional(pick(o, "withUser")) ?? toPerson(pick(o, "holder"))?.name,
    canEdit: pick(o, "canEdit") === true,
    buttons: fromActions && fromActions.length > 0 ? fromActions : fromKeys,
    note: optional(pick(o, "note")),
  };
};

const personText = (v: unknown, o: RawRecord, nameKeys: string[], designationKeys: string[]) => {
  const p = toPerson(v, nameKeys, designationKeys, o);
  return p ? (p.designation ? `${p.name} (${p.designation})` : p.name) : "–";
};

export const toSteps = (data: unknown): MethodologyStep[] => {
  const o = isRecord(data) ? data : undefined;
  const list = Array.isArray(data) ? data : ((pick(o, "steps", "items", "trail", "history") as unknown[]) ?? []);
  return list.filter(isRecord).map((s, i) => ({
    id: text(pick(s, "id", "trailId")) || String(i),
    action: text(pick(s, "actionName", "actionLabel", "statusName")) || "Updated",
    from: personText(pick(s, "from", "markFrom"), s, ["fromName", "fromUserName", "markFromName"], ["fromDesignation"]),
    to: personText(pick(s, "to", "markTo"), s, ["toName", "toUserName", "markToName"], ["toDesignation"]),
    date: optional(pick(s, "markDate", "mark_date", "date", "createdAt", "actedAt", "at")),
    remarks: text(pick(s, "remarks", "comments", "comment")),
    pdfPath: optional(pick(s, "pdfPath", "pdf_path", "methodologyPdfPath")),
  }));
};

export const toPdfPath = (data: unknown) =>
  typeof data === "string" ? optional(data) : optional(pick(isRecord(data) ? data : undefined, "pdfPath", "path", "url"));
