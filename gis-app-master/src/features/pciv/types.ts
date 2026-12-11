
export type PcivButton = "submit" | "forward" | "referBack" | "complete" | "cancel";

export interface PcivButtonItem {
  key: string | null;
  label: string | null;
  enabled: boolean;
  disabledReason: string | null;
}

export interface PcivButtonsResponse {
  pcivId: number;
  status: number;
  statusName: string;
  withUser: string | null;
  canEdit: boolean;
  buttons: PcivButton[];
  actions?: PcivButtonItem[] | null;
  note: string | null;
}

export interface PcivPerson {
  userId: number;
  name: string;
  designation: string;
}

export interface PcivActionResponse {
  pcivId: number;
  action: number;
  status: number;
  statusName: string;
  holder: PcivPerson | null;
  pdfPath: string | null;
  trailId: number;
  evaluationProjectId: number | null;
}

export interface PcivReportTrail {
  id: number;
  pcIv_id: number;
  mark_From: number;
  mark_to: number;
  remarks: string | null;
  mark_date: string;
  pciv_pdf_path: string | null;
  status: number;
  from_status: number | null;
  action: number | null;
  actor_role: string | null;
}

export interface PcivSignature {
  id: number;
  pcivId: number;
  stage: number;
  signedByUserId: number;
  name: string;
  designation: string;
  signaturePath: string;
  signedAt: string;
  trailId: number;
  isActive: boolean;
}

export interface PcivInboxReport {
  id: number;
  visitId: number | null;
  pcivId: number;
  projectId: number | null;
  submittedFrom: number | null;
  submittedTo: number | null;
  remarks: string | null;
  projectName: string;
  gsNo: string;
  reportPath: string;
  status: number;
  statusName?: string;
  submittedDate: string;
  issuanceDate: string | null;
  reportType: number;
  intiallyUserId: number;
  intiallyUser: string;
  intiallyDesignation: string;
  isFocalPerson: boolean;
  lastAction?: number | null;
}

export interface PcivSubmittedReportsResult {
  totalIssuedCount: number;
  reports: PcivInboxReport[];
}

export interface PcivInboxRow {
  status: number;
  submittedFrom: number | null;
  submittedTo: number | null;
  lastAction?: number | null;
}

export interface PcivPanelLabels {
  buttons?: Partial<Record<PcivButton, string>>;
  forwardTo?: string;
}

export interface PcivInboxTab<T> {
  id: number;
  label: string;
  pending?: boolean;
  count: number;
  filteredData: T[];
}
