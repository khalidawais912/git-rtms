import { ReactNode } from "react";
import { MethodologyAction, MethodologyDrawerMode, MethodologyTab } from "./enums";

export type RawRecord = Record<string, unknown>;

export interface MethodologyPerson {
  userId?: number;
  name: string;
  designation: string;
}

export interface MethodologyRow {
  id: number;
  pcivId?: number;
  gsNo: string;
  projectName: string;
  status: number;
  statusName: string;
  holder?: MethodologyPerson;
  createdBy?: MethodologyPerson;
  submittedAt?: string;
  pdfPath?: string;
  district?: string;
  sector?: string;
  sponsor?: string;
  executing?: string;
}

export interface MethodologyDetail extends MethodologyRow {
  methodologyTextValue: string;
  assignedDd?: MethodologyPerson;
  evaluationProjectId?: number;
}

export interface MethodologyList {
  rows: MethodologyRow[];
  counts: Partial<Record<MethodologyTab, number>>;
}

export interface MethodologyButton {
  action: MethodologyAction;
  label: string;
  enabled: boolean;
  disabledReason?: string;
}

export interface MethodologyButtons {
  status?: number;
  statusName: string;
  withUser?: string;
  canEdit: boolean;
  buttons: MethodologyButton[];
  note?: string;
}

export interface MethodologyStep {
  id: string;
  action: string;
  from: string;
  to: string;
  date?: string;
  remarks: string;
  pdfPath?: string;
}

export interface MethodologyPressBody {
  remarks?: string;
  toUserId?: number;
}

export interface MethodologyTabConfig {
  id: MethodologyTab;
  label: string;
}

export interface MethodologyListProps {
  initialTab?: MethodologyTab;
}

export interface MethodologyDrawerProps {
  row: MethodologyRow;
  mode: MethodologyDrawerMode;
  onClose: () => void;
  onActed: () => void;
}

export interface MethodologyHistoryProps {
  steps?: MethodologyStep[];
  onPdf: (path: string) => void;
}

export interface MethodologySectionProps {
  icon: ReactNode;
  title: string;
  defaultOpen: boolean;
  children: ReactNode;
}
