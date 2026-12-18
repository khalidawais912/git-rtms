import { EcmKind, EcmListId, EcmStatus } from "./enums";
import { EcmKindConfig, EcmListConfig } from "./types";

export const ECM_KIND: Record<EcmKind, EcmKindConfig> = {
  [EcmKind.Pre]: {
    word: "Pre ECM",
    plural: "Pre ECMs",
    namePlaceholder: "For example: 1st Pre ECM of 2027",
    numberPlaceholder: "For example: PRE-2027/01",
    waitingHint: "They are the projects whose evaluation report is issued.",
  },
  [EcmKind.Ecm]: {
    word: "ECM",
    plural: "ECMs",
    namePlaceholder: "For example: 2nd ECM of 2027",
    numberPlaceholder: "For example: ECM-2027/02",
    waitingHint: "They are the projects whose Pre ECM is Cleared.",
  },
};

export const ECM_LISTS: EcmListConfig[] = [
  { id: EcmListId.PreUpcoming, kind: EcmKind.Pre, title: "Upcoming Pre ECM" },
  { id: EcmListId.Upcoming, kind: EcmKind.Ecm, title: "Upcoming ECM" },
];

export const ECM_STATUSES: EcmStatus[] = [EcmStatus.InProgress, EcmStatus.Rescheduled, EcmStatus.Cancel, EcmStatus.Cleared];

export const ECM_STATUS_LABEL: Record<EcmStatus, string> = {
  [EcmStatus.InProgress]: "In Progress",
  [EcmStatus.Rescheduled]: "Rescheduled",
  [EcmStatus.Cancel]: "Cancel",
  [EcmStatus.Cleared]: "Cleared",
};

export const ECM_PATHS = {
  hub: "/ecms",
  list: (id: EcmListId) => `/ecms/list?list=${id}`,
  master: "/ecms/master",
  preMaster: "/ecms/pre-master",
  summary: "/ecms/summary",
};

export const ECM_API_MISSING = "The ECM service is not available yet. Nothing was saved.";
