import { ReactNode } from "react";
import { EcmDecision, EcmDialogMode, EcmKind, EcmListId, EcmRole, EcmStatus, PreEcmFormSlot, SneType } from "./enums";

export type RawRecord = Record<string, unknown>;

export interface EcmMeeting {
  id: number;
  name: string;
  number: string;
  date: string;
  status: EcmStatus;
  statusLabel: string;
  remarks?: string;
  rescheduleReason?: string;
  projects: number;
  marked: number;
  pending: number;
  cleared: number;
  deferred: number;
  hasMom: boolean;
  createdBy?: string;
  projectNames: string[];
}

export interface SnePost {
  postName: string;
  demandedQuantity: number;
  recommendedQuantity: number;
  monthly: number;
  yearly: number;
  attachment?: string;
}

export interface SneCostHead {
  headName: string;
  demandedCost: number;
  recommendedCost: number;
  monthly: number;
  yearly: number;
  attachment?: string;
}

export interface EcmMeetingProject {
  pcivId: number;
  name: string;
  gsNo?: string;
  department?: string;
  type?: string;
  sneLabel?: string;
  cost?: number;
  reviewedBy?: string;
  decision: EcmDecision;
  decisionLabel: string;
  markingComplete: boolean;
  remarks?: string;
  deferralReason?: string;
  canRecordDecision: boolean;
  decisionText?: string;
  deferredAttachment?: string;
  isSneRequired?: boolean;
  sneType?: SneType;
  sneTypeLabel?: string;
  posts: SnePost[];
  costHeads: SneCostHead[];
  form?: PreEcmFormSummary;
}

export interface PreEcmFormSummary {
  filled: number;
  total: number;
  missing: number;
  complete: boolean;
  ready: boolean;
  canEdit: boolean;
  canMarkReady: boolean;
}

export interface PreEcmFormFile {
  slot: PreEcmFormSlot;
  path: string;
  name: string;
  extension: string;
  sizeBytes: number;
  uploadedBy?: string;
  uploadedAt?: string;
}

export interface PreEcmFormItem {
  slot: PreEcmFormSlot;
  label: string;
  date?: string;
  file?: PreEcmFormFile;
}

export interface PreEcmFormEfoas {
  submission?: string;
  approval?: string;
  issuance?: string;
}

export interface PreEcmForm extends PreEcmFormSummary {
  preEcmId: number;
  pcivId: number;
  projectName: string;
  decision: EcmDecision;
  efoas: PreEcmFormEfoas;
  letters: PreEcmFormItem[];
  documents: PreEcmFormItem[];
  readyBy?: string;
  readyAt?: string;
  canRecordDecision: boolean;
}

export interface PreEcmFormDates {
  efoas: PreEcmFormEfoas;
  letters: Partial<Record<PreEcmFormSlot, string>>;
}

export interface EcmMeetingDetail extends EcmMeeting {
  mom?: string;
  allProjectsMarked: boolean;
  canEdit: boolean;
  canChangeStatus: boolean;
  canMarkCleared: boolean;
  meetingDateReached: boolean;
  projectRows: EcmMeetingProject[];
}

export interface EcmProject {
  id: number;
  name: string;
  gsNo?: string;
  department?: string;
  cost?: number;
  sneLabel?: string;
  type?: string;
  added: boolean;
  statusLabel?: string;
}

export type EcmStatusCounts = Record<EcmStatusFilter, number>;

export interface EcmList {
  rows: EcmMeeting[];
  counts?: EcmStatusCounts;
}

export interface EcmMeetingInput {
  name: string;
  number: string;
  date: string;
  remarks: string;
  projectIds: number[];
  minutes?: File;
}

export interface EcmStatusInput {
  status: EcmStatus.Rescheduled | EcmStatus.Cancelled | EcmStatus.Cleared;
  remarks?: string;
  nextDate?: string;
  rescheduleReason?: string;
}

export interface PreEcmDecisionInput {
  status: EcmDecision.Cleared | EcmDecision.Deferred;
  remarks: string;
  deferralReason?: string;
}

export interface SneRowInput<T> {
  row: T;
  file?: File;
}

export interface EcmDecisionInput {
  status: EcmDecision.Cleared | EcmDecision.Deferred;
  decision: string;
  remarks: string;
  deferredAttachment?: File;
  isSneRequired?: boolean;
  sneType?: SneType;
  posts: SneRowInput<SnePost>[];
  costHeads: SneRowInput<SneCostHead>[];
}

export interface EcmSummaryRow {
  id: number;
  name: string;
  number: string;
  date: string;
  projects: number;
  cleared: number;
  deferred: number;
  sne: number;
  posts: number;
  recurringCost: number;
}

export interface EcmKindConfig {
  word: string;
  plural: string;
  namePlaceholder: string;
  numberPlaceholder: string;
  waitingHint: string;
}

export interface EcmListConfig {
  id: EcmListId;
  kind: EcmKind;
  title: string;
}

export interface EcmListPageProps {
  initialList: EcmListId;
}

export interface EcmMasterTableProps {
  kind: EcmKind;
}

export interface EcmMeetingDialogProps {
  kind: EcmKind;
  mode: EcmDialogMode;
  meeting?: EcmMeetingDetail;
  withProjects: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export interface EcmMeetingDetailProps {
  kind: EcmKind;
  id: number;
  role: EcmRole;
  onClose: () => void;
  onChanged: () => void;
}

export interface EcmStatusDialogProps {
  kind: EcmKind;
  meeting: EcmMeetingDetail;
  onClose: () => void;
  onSaved: () => void;
}

export interface EcmDecisionDialogProps {
  kind: EcmKind;
  meeting: EcmMeetingDetail;
  project: EcmMeetingProject;
  onClose: () => void;
  onSaved: () => void;
}

export interface EcmModalProps {
  title: string;
  subtitle?: string;
  icon: ReactNode;
  wide?: boolean;
  onClose: () => void;
  onSubmit?: () => void;
  footer?: ReactNode;
  children: ReactNode;
}

export interface EcmStatusPillProps {
  status: EcmStatus;
  label?: string;
}

export interface EcmDecisionPillProps {
  decision: EcmDecision;
  label?: string;
}

export interface EcmPageHeadProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  back: { href: string; label: string };
  crumbs: { href?: string; label: string }[];
  actions?: ReactNode;
}

export type EcmStatusFilter = EcmStatus | "all";

export interface PreEcmFormDialogProps {
  meetingId: number;
  project: EcmMeetingProject;
  onClose: () => void;
  onChanged: () => void;
}

export interface PreEcmDocumentsProps {
  meetingId: number;
  pcivId: number;
}
