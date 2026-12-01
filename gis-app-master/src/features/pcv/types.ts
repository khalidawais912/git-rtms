import { PcivButton, PcivPerson } from "@/features/pciv";
import { AgencyItem } from "@/features/agencies";

export type PcvButton = PcivButton;
export type PcvPerson = PcivPerson;

export interface PcvButtonsResponse {
  pcvId?: number;
  status: number;
  statusName: string;
  withUser: string | null;
  canEdit: boolean;
  buttons: PcvButton[];
  note: string | null;
}

export interface PcvActionResponse {
  status: number;
  statusName: string;
}

export interface PcvListItem {
  id: number;
  projectName?: string | null;
  name?: string | null;
  submissionNo: number;
  status: number;
  statusName?: string | null;
  departmentName?: string | null;
  sectorName?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  completedAt?: string | null;
}

export interface PcvOverviewItem extends PcvListItem {
  projectId?: number | null;
  departmentId?: number | null;
  location?: string | null;
  sector?: string | null;
  subSector?: string | null;
  sponsoringAgency?: AgencyItem[] | null;
  executingAgency?: AgencyItem[] | null;
  submissionDate?: string | null;
  pcVPerformaPath?: string | null;
}

export interface PcvMain {
  id: number;
  projectName: string;
  submissionNo: number;
  status: number;
  statusName?: string | null;
  sectorId?: number | null;
  sponsoringAgency?: AgencyItem[] | null;
  executingAgency?: AgencyItem[] | null;
  initiatedByName?: string | null;
  initiatedBySignaturePath?: string | null;
  completedAt?: string | null;
  [key: string]: unknown;
}

export interface PcvPhoto {
  id: number;
  path: string;
  fileName?: string | null;
}

export interface PcvChapter {
  chapterNo: number;
  title: string;
  subtitle: string | null;
  allowsPhotos: boolean;
  content: string | null;
  photos: PcvPhoto[] | null;
}

export interface PcvForm {
  pcvMain: PcvMain;
  chapters: PcvChapter[];
}

export interface PcvHeaderUpdate {
  sectorId?: number | null;
  sponsoringAgencyIds?: number[];
  executingAgencyIds?: number[];
  initiatedByName?: string;
}

export type PcvBlockedReason =
  | "openPcv"
  | "notOpenYet"
  | "allSubmissionsUsed"
  | "missingCompletionDate"
  | "nameRequired";

export interface PcvCreateResult {
  id: number;
  name: string;
  submissionNo: number;
  blockedReason?: PcvBlockedReason | null;
  nextSubmissionOpensOn?: string | null;
  openPcvId?: number | null;
}
