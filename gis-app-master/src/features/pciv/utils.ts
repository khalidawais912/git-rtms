import { PCIV_ACTION, PCIV_FINAL_STATUSES, PCIV_STATUS } from "./constants";
import { PcivInboxRow, PcivInboxTab } from "./types";

export const PCIV_PENDING_TAB_ID = 1;

export const isPendingWithUser = (row: PcivInboxRow, userId: number) =>
  !PCIV_FINAL_STATUSES.includes(row.status) &&
  row.submittedFrom !== userId &&
  (row.submittedTo === userId || !row.submittedTo);

export const isSentByUser = (row: PcivInboxRow, userId: number) =>
  !PCIV_FINAL_STATUSES.includes(row.status) && !isPendingWithUser(row, userId);

export const isReferredBack = (row: PcivInboxRow) =>
  row.lastAction === PCIV_ACTION.REFER_BACK;

export interface PcivTabDefinition {
  id: number;
  label: string;
  match: (row: PcivInboxRow, userId: number) => boolean;
  pending?: boolean;
}

export const PCIV_DEFAULT_TABS: PcivTabDefinition[] = [
  { id: PCIV_PENDING_TAB_ID, label: "", match: isPendingWithUser, pending: true },
  { id: 2, label: "SENT BY ME", match: isSentByUser },
  {
    id: 3,
    label: "COMPLETED",
    match: (r) =>
      r.status === PCIV_STATUS.COMPLETED ||
      r.status === PCIV_STATUS.MARKED_TO_EVALUATION,
  },
  { id: 4, label: "CANCELLED", match: (r) => r.status === PCIV_STATUS.CANCELLED },
];

export const buildPcivInboxTabs = <T extends PcivInboxRow>(
  rows: T[],
  userId: number,
  definitions: PcivTabDefinition[] = PCIV_DEFAULT_TABS,
): PcivInboxTab<T>[] =>
  definitions.map(({ id, label, match, pending }) => {
    const filteredData = rows.filter((r) => match(r, userId));
    return { id, label, pending, filteredData, count: filteredData.length };
  });
