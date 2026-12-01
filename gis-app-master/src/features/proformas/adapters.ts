import {
  getPcivButtons,
  getPcivDocuments,
  getPcivForwardTargets,
  getPcivHistory,
  getPcivInbox,
  PcivApiError,
  pcivFileUrl,
  PcivButton,
  PcivButtonsResponse,
  PcivPerson,
  PcivReportTrail,
  PcivSubmittedReportsResult,
  pressPcivButton,
} from "@/features/pciv";
import {
  getPcvButtons,
  getPcvForwardTargets,
  getPcvHistory,
  getPcvInbox,
  PcvApiError,
  pcvFileUrl,
  pressPcvButton,
} from "@/features/pcv";

export type ProformaType = "pc4" | "pc5";

export interface ProformaDocument {
  id: number | string;
  name: string;
  path: string;
  category?: string;
  fileType?: string;
  sizeBytes?: number;
  uploadedAt?: string;
}

export const PROFORMA_TYPES: ProformaType[] = ["pc4", "pc5"];

export interface ProformaAdapter {
  type: ProformaType;
  label: string;
  description: string;
  inbox: (userId: number) => Promise<PcivSubmittedReportsResult>;
  history: (id: number) => Promise<PcivReportTrail[]>;
  buttons: (id: number) => Promise<PcivButtonsResponse>;
  forwardTargets: (id: number) => Promise<PcivPerson[]>;
  press: (
    id: number,
    button: PcivButton,
    body: { remarks?: string; toUserId?: number },
  ) => Promise<{ statusName: string }>;
  fileUrl: (path?: string | null) => string | undefined;
  documents: (id: number) => Promise<ProformaDocument[]>;
}

const noDocuments = async (): Promise<ProformaDocument[]> => [];

export const PROFORMA_ADAPTERS: Record<ProformaType, ProformaAdapter> = {
  pc4: {
    type: "pc4",
    label: "PC-IV",
    description: "Project completion proforma",
    inbox: getPcivInbox,
    history: getPcivHistory,
    buttons: getPcivButtons,
    forwardTargets: getPcivForwardTargets,
    press: pressPcivButton,
    fileUrl: pcivFileUrl,
    documents: getPcivDocuments,
  },
  pc5: {
    type: "pc5",
    label: "PC-V",
    description: "Yearly proforma after completion",
    inbox: getPcvInbox,
    history: getPcvHistory,
    buttons: async (id) => ({ pcivId: id, ...(await getPcvButtons(id)) }),
    forwardTargets: getPcvForwardTargets,
    press: pressPcvButton,
    fileUrl: pcvFileUrl,
    documents: noDocuments,
  },
};

export const proformaErrorText = (err: unknown) =>
  err instanceof PcivApiError || err instanceof PcvApiError ? err.message : "Something went wrong.";

export const proformaErrorCode = (err: unknown) =>
  err instanceof PcivApiError || err instanceof PcvApiError ? err.code : undefined;

export const isProformaType = (value: unknown): value is ProformaType =>
  value === "pc4" || value === "pc5";
