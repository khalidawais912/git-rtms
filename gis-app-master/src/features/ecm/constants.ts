import { EcmDecision, EcmKind, EcmListId, EcmRole, EcmStatus, PreEcmFormSlot, PreEcmFormStep, SneType } from "./enums";
import { EcmKindConfig, EcmListConfig, PreEcmFormEfoas } from "./types";

export const ECM_KIND: Record<EcmKind, EcmKindConfig> = {
  [EcmKind.Pre]: {
    word: "Pre ECM",
    plural: "Pre ECMs",
    namePlaceholder: "For example: 1st Pre ECM of 2027",
    numberPlaceholder: "For example: PRE-2027/01",
    waitingHint: "They are the projects whose Methodology is Issued and that have at least one conducted visit.",
  },
  [EcmKind.Ecm]: {
    word: "ECM",
    plural: "ECMs",
    namePlaceholder: "For example: 2nd ECM of 2027",
    numberPlaceholder: "For example: ECM-2027/02",
    waitingHint: "They are the projects Cleared in a Cleared Pre ECM.",
  },
};

export const ECM_LISTS: EcmListConfig[] = [
  { id: EcmListId.PreUpcoming, kind: EcmKind.Pre, title: "Upcoming Pre ECM" },
  { id: EcmListId.Upcoming, kind: EcmKind.Ecm, title: "Upcoming ECM" },
];

export const ECM_STATUSES: EcmStatus[] = [EcmStatus.InProgress, EcmStatus.Rescheduled, EcmStatus.Cancelled, EcmStatus.Cleared];

export const ECM_STATUS_LABEL: Record<EcmStatus, string> = {
  [EcmStatus.InProgress]: "In Progress",
  [EcmStatus.Rescheduled]: "Rescheduled",
  [EcmStatus.Cancelled]: "Cancelled",
  [EcmStatus.Cleared]: "Cleared",
};

export const ECM_COUNT_KEY: Record<EcmStatus, string> = {
  [EcmStatus.InProgress]: "inProgress",
  [EcmStatus.Rescheduled]: "rescheduled",
  [EcmStatus.Cancelled]: "cancelled",
  [EcmStatus.Cleared]: "cleared",
};

export const ECM_DECISION_LABEL: Record<EcmDecision, string> = {
  [EcmDecision.Pending]: "Pending",
  [EcmDecision.Cleared]: "Cleared",
  [EcmDecision.Deferred]: "Deferred",
};

export const SNE_TYPE_LABEL: Record<SneType, string> = {
  [SneType.Posts]: "Posts",
  [SneType.Cost]: "Cost",
  [SneType.Both]: "Posts and Cost",
};

export const ECM_ROLE_BY_NAME: Record<string, EcmRole> = {
  "deputy director": EcmRole.Dd,
  "super admin": EcmRole.Dd,
  users: EcmRole.Ad,
  user: EcmRole.Ad,
  "assistant director": EcmRole.Ad,
};

export const FORM_ACCEPT = ".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp";
export const MOM_ACCEPT = ".pdf,.docx";
export const DECISION_ACCEPT = "image/*,.pdf,.doc,.docx";
export const ECM_MAX_FILE_MB = 20;
export const SEARCH_DELAY_MS = 350;

export const DASHBOARD_PATH = "/dashboard";

export const ECM_PATHS = {
  hub: "/ecms",
  list: (id: EcmListId) => `/ecms/list?list=${id}`,
  master: "/ecms/master",
  preMaster: "/ecms/pre-master",
  summary: "/ecms/summary",
};

export const ECM_API_MISSING = "The ECM service is not available on this server yet.";

export const PRE_ECM_FORM_FIELDS = 15;

export const EFOAS_FIELDS: { key: keyof PreEcmFormEfoas; label: string }[] = [
  { key: "submission", label: "eFOAS submission date" },
  { key: "approval", label: "eFOAS approval date" },
  { key: "issuance", label: "eFOAS issuance date" },
];

export const LETTER_DATE_KEY: Record<number, string> = {
  [PreEcmFormSlot.Reminder1]: "reminder1Date",
  [PreEcmFormSlot.Reminder2]: "reminder2Date",
  [PreEcmFormSlot.Reminder3]: "reminder3Date",
  [PreEcmFormSlot.FirstLetterToPnd]: "firstLetterToPndDate",
  [PreEcmFormSlot.SecondLetterToPnd]: "secondLetterToPndDate",
};

export const FORM_STEPS: { step: PreEcmFormStep; title: string; hint: string }[] = [
  { step: PreEcmFormStep.Efoas, title: "eFOAS", hint: "3 dates" },
  { step: PreEcmFormStep.Letters, title: "Letters", hint: "date and file for each" },
  { step: PreEcmFormStep.Documents, title: "Documents", hint: "Presentation and Working paper" },
];
