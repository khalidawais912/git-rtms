import {
  isPendingWithUser,
  isReferredBack,
  isSentByUser,
  PCIV_ACTION,
  PCIV_ACTION_LABEL,
  PCIV_STATUS,
  PCIV_STATUS_NAME,
  PcivInboxRow,
} from "@/features/pciv";
import { ActionTone } from "./types";

export const formatDate = (value?: string | null) =>
  value
    ? new Date(value)
        .toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })
        .replace(/^(\w+) /, "$1, ")
    : "";

export const formatTime = (value?: string | null) =>
  value ? new Date(value).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }) : "";

export const formatDateTime = (value?: string | null) =>
  value ? `${formatDate(value)} (${formatTime(value)})` : "–";

export type ProformaTabId =
  | "all"
  | "attached"
  | "dgme"
  | "referbackByDgme"
  | "referbackToDept"
  | "inprogress"
  | "sent"
  | "completed"
  | "cancelled";

export type ProformaListId = "main" | "referback";

interface TabDefinition {
  id: ProformaTabId;
  label: string;
  match: (row: PcivInboxRow, userId: number) => boolean;
}

export const PROFORMA_TABS: TabDefinition[] = [
  { id: "all", label: "All", match: () => true },
  {
    id: "attached",
    label: "Submitted by Attached Dept.",
    match: (r, userId) => isPendingWithUser(r, userId) && !isReferredBack(r),
  },
  {
    id: "dgme",
    label: "Submitted To DGM&E",
    match: (r, userId) => isSentByUser(r, userId) && !isReferredBack(r),
  },
  {
    id: "referbackByDgme",
    label: "Refer Back by DGM&E",
    match: (r, userId) => isPendingWithUser(r, userId) && isReferredBack(r),
  },
  {
    id: "referbackToDept",
    label: "Refer Back to Attached Department",
    match: (r, userId) => isSentByUser(r, userId) && isReferredBack(r),
  },
  { id: "inprogress", label: "In Progress", match: isPendingWithUser },
  { id: "sent", label: "Sent by Me", match: isSentByUser },
  {
    id: "completed",
    label: "Completed",
    match: (r) => r.status === PCIV_STATUS.COMPLETED || r.status === PCIV_STATUS.MARKED_TO_EVALUATION,
  },
  { id: "cancelled", label: "Cancelled", match: (r) => r.status === PCIV_STATUS.CANCELLED },
];

const LIST_TABS: Record<ProformaListId, ProformaTabId[]> = {
  main: ["attached", "dgme", "completed", "cancelled"],
  referback: ["referbackByDgme", "referbackToDept", "completed", "cancelled"],
};

const tabById = (id: ProformaTabId) => PROFORMA_TABS.find((t) => t.id === id)!;

const ROLE_TABS: Record<string, [ProformaTabId, string][]> = {
  "department head": [
    ["attached", "Submitted by (Administrative Department)"],
    ["dgme", "Mark To (Director)"],
    ["referbackToDept", "Referback To (Department)"],
    ["referbackByDgme", "Referback By (D)"],
  ],
  director: [
    ["attached", "Mark By (DG)"],
    ["dgme", "Mark To (DD)"],
    ["referbackByDgme", "Referback By (DD)"],
    ["referbackToDept", "Referback To (DG)"],
  ],
  "deputy director": [
    ["attached", "Mark By (D)"],
    ["dgme", "Assigned To (AD)"],
    ["referbackByDgme", "Referback By (AD)"],
    ["referbackToDept", "Referback To (D)"],
  ],
};

const DEFAULT_TABS: ProformaTabId[] = ["inprogress", "sent", "completed", "cancelled"];

export const tabsOf = (list: ProformaListId, role?: string): TabDefinition[] => {
  const all = tabById("all");
  if (!role || role === "administrative secretary") return [all, ...LIST_TABS[list].map(tabById)];
  const named = ROLE_TABS[role];
  return [all, ...(named ? named.map(([id, label]) => ({ ...tabById(id), label })) : DEFAULT_TABS.map(tabById))];
};

export const isProformaList = (value: unknown): value is ProformaListId => value === "main" || value === "referback";

export const isProformaTab = (value: unknown): value is ProformaTabId =>
  PROFORMA_TABS.some((t) => t.id === value);

export const statusText = (row: { status: number; statusName?: string }) =>
  row.statusName || PCIV_STATUS_NAME[row.status] || `Status ${row.status}`;

export const statusTone = (status: number): "ok" | "wait" | "no" => {
  if (status === PCIV_STATUS.CANCELLED) return "no";
  if (
    status === PCIV_STATUS.COMPLETED ||
    status === PCIV_STATUS.MARKED_TO_EVALUATION ||
    status === PCIV_STATUS.APPROVED_BY_SECRETARY ||
    status === PCIV_STATUS.APPROVED_BY_DG
  ) {
    return "ok";
  }
  return "wait";
};

export const plural = (n: number) => `${n} ${n === 1 ? "proforma" : "proformas"}`;

export const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export const daysBetween = (from: string, to: Date) =>
  Math.max(0, Math.floor((to.getTime() - new Date(from).getTime()) / 86400000));

export const oldestFirst = <T extends { mark_date: string }>(steps: T[]) =>
  [...steps].sort((a, b) => new Date(a.mark_date).getTime() - new Date(b.mark_date).getTime());

const CLOSED = new Set<number>([PCIV_STATUS.COMPLETED, PCIV_STATUS.MARKED_TO_EVALUATION, PCIV_STATUS.CANCELLED]);

export const historySummary = (
  row: { status: number; submittedDate?: string | null },
  history: { action: number | null; mark_date: string }[],
  now = new Date(),
) => {
  const steps = oldestFirst(history);
  const start = row.submittedDate || steps[0]?.mark_date;
  const last = steps[steps.length - 1]?.mark_date;
  const end = CLOSED.has(row.status) && last ? new Date(last) : now;
  const referbacks = steps.filter((s) => s.action === PCIV_ACTION.REFER_BACK).length;
  return [
    start && `Submitted by the department on ${formatDate(start)}`,
    start && `${count(daysBetween(start, end), "day")} in process`,
    count(steps.length, "step"),
    count(referbacks, "referback"),
  ]
    .filter(Boolean)
    .join(" · ");
};

export const actionLabel = (action: number | null) =>
  action === null ? "Marked" : (PCIV_ACTION_LABEL[action] ?? "Updated");

export const actionTone = (action: number | null): ActionTone => {
  if (action === PCIV_ACTION.REFER_BACK || action === PCIV_ACTION.CANCEL) return "rose";
  if (action === PCIV_ACTION.APPROVE || action === PCIV_ACTION.COMPLETE || action === PCIV_ACTION.SEND_TO_EVALUATION) return "good";
  return "plain";
};

export const documentLine = (doc: { name: string; path: string; fileType?: string; sizeBytes?: number; uploadedAt?: string }) => {
  const ext = doc.fileType || doc.path.split("?")[0].split(".").pop() || "";
  const size =
    doc.sizeBytes === undefined
      ? ""
      : doc.sizeBytes >= 1024 * 1024
        ? `${(doc.sizeBytes / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(doc.sizeBytes / 1024))} KB`;
  const uploaded = doc.uploadedAt
    ? `Uploaded ${new Date(doc.uploadedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`
    : "";
  return [ext.toUpperCase(), size, uploaded].filter(Boolean).join(" · ");
};
