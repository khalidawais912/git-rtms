import { ReactNode } from "react";
import { EcmDialogMode, EcmKind, EcmListId, EcmStatus } from "./enums";

export interface EcmMeeting {
  id: number;
  name: string;
  number: string;
  status: EcmStatus;
  date: string;
  remarks?: string;
  statusDate?: string;
  projects: number;
  cleared: number;
  deferred: number;
}

export interface EcmProject {
  id: number;
  name: string;
  gsNo: string;
  department: string;
  cost?: number;
  sne?: boolean;
  type: string;
  added: boolean;
}

export interface EcmMeetingInput {
  name: string;
  number: string;
  date: string;
  status: EcmStatus;
  remarks: string;
  projectIds: number[];
  minutes?: File;
}

export interface EcmSummaryRow {
  id: number;
  name: string;
  number: string;
  date: string;
  preEcm?: string;
  projects: number;
  cleared: number;
  deferred: number;
  sne: number;
  posts: string;
  recurringCost: string;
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
  meeting?: EcmMeeting;
  withProjects: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export interface EcmStatusPillProps {
  status: EcmStatus;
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
