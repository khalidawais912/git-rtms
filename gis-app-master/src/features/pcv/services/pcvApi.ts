import apiClient, { AxiosError } from "@/services/client";
import {
  GENERATE_REPORT_API,
  PCV_API,
  PCV_MAIN_API,
  PCV_OVERVIEW_API,
  PCV_WORKFLOW_API,
} from "@/services/endpoints";
import { BaseResponse } from "@/services/types";
import { PcivInboxReport, PcivReportTrail, PcivSubmittedReportsResult } from "@/features/pciv";
import {
  PcvActionResponse,
  PcvButton,
  PcvButtonsResponse,
  PcvCreateResult,
  PcvForm,
  PcvHeaderUpdate,
  PcvListItem,
  PcvOverviewItem,
  PcvMain,
  PcvPerson,
} from "../types";
import { PcvOverviewCounts, PcvTileCounts, toPcvTileCounts } from "../overviewCounts";

export class PcvApiError extends Error {
  constructor(
    public code: number,
    message: string,
    public data?: unknown,
  ) {
    super(message);
    this.name = "PcvApiError";
  }
}

const request = async <T>(
  call: Promise<{ data: BaseResponse<T> }>,
  okCode = 200,
): Promise<T> => {
  try {
    const { data } = await call;
    if (data.responseCode === okCode) return data.data;
    throw new PcvApiError(data.responseCode, data.responseMessage, data.data);
  } catch (err) {
    if (err instanceof PcvApiError) throw err;
    const response = (err as AxiosError<Partial<BaseResponse<unknown>>>).response;
    if (response?.status === 401) {
      throw new PcvApiError(401, "Your session has expired. Please log in again.");
    }
    throw new PcvApiError(
      response?.data?.responseCode ?? response?.status ?? 0,
      response?.data?.responseMessage ?? "Something went wrong.",
      response?.data?.data,
    );
  }
};

const multipart = { headers: { "Content-Type": "multipart/form-data" } };

export const getPcvList = async (mine: boolean) =>
  (await request<PcvListItem[] | null>(
    apiClient.get(`${PCV_API}/GetALLPCVs`, { params: { mine } }),
  )) ?? [];

export const createPcv = (name: string) =>
  request<PcvCreateResult>(apiClient.post(PCV_MAIN_API, { id: 0, name: name.trim() }));

export const getPcv = async (pcvId: number): Promise<PcvForm> => {
  const form = await request<PcvForm>(
    apiClient.get(`${PCV_API}/GetPcVAsync`, { params: { pcvId } }),
  );
  return {
    pcvMain: form.pcvMain,
    chapters: [...(form.chapters ?? [])]
      .map((c) => ({ ...c, photos: c.photos ?? [] }))
      .sort((a, b) => a.chapterNo - b.chapterNo),
  };
};

export const saveChapter = (pcvId: number, chapterNo: number, content: string) =>
  request<unknown>(
    apiClient.post(
      `${PCV_API}/SaveOrUpdatePcVAsync`,
      { pcvMain: { id: pcvId }, chapters: [{ chapterNo, content }] },
      { params: { headId: chapterNo } },
    ),
  );

export const saveAllPcv = (
  pcvMain: PcvMain,
  chapters: { chapterNo: number; content: string }[],
  agencies: { sponsoringAgencyIds: number[]; executingAgencyIds: number[] },
) =>
  request<unknown>(
    apiClient.post(`${PCV_API}/SaveAllPcVAsync`, { pcvMain, chapters, ...agencies }),
  );

export const updatePcvHeader = (pcvId: number, update: PcvHeaderUpdate) =>
  request<unknown>(apiClient.put(`${PCV_MAIN_API}/${pcvId}`, update));

export const uploadInitiatedBySignature = (pcvId: number, file: File) => {
  const body = new FormData();
  body.append("PcvId", String(pcvId));
  body.append("Type", "initiatedBy");
  body.append("File", file);
  return request<unknown>(apiClient.post(`${PCV_API}/UploadSignatureAsync`, body, multipart));
};

export const uploadChapterPhoto = (pcvId: number, chapterNo: number, file: File) => {
  const body = new FormData();
  body.append("PcvId", String(pcvId));
  body.append("ChapterNo", String(chapterNo));
  body.append("File", file);
  return request<unknown>(apiClient.post(`${PCV_API}/UploadChapterPhotoAsync`, body, multipart));
};

export const deleteChapterPhoto = (photoId: number) =>
  request<unknown>(
    apiClient.delete(`${PCV_API}/DeleteChapterPhotoAsync`, { params: { photoId } }),
  );

export const generatePcvPreview = (pcvId: number) =>
  request<string>(
    apiClient.post(`${GENERATE_REPORT_API}/GenerateReportPCV`, null, { params: { pcvId } }),
    1,
  );

const BUTTON_PATH: Record<PcvButton, string> = {
  submit: "submit",
  forward: "forward",
  referBack: "refer-back",
  complete: "complete",
  cancel: "cancel",
};

export const getPcvButtons = (pcvId: number) =>
  request<PcvButtonsResponse>(apiClient.get(`${PCV_WORKFLOW_API}/${pcvId}/buttons`));

export const getPcvForwardTargets = async (pcvId: number) =>
  (await request<PcvPerson[] | null>(
    apiClient.get(`${PCV_WORKFLOW_API}/${pcvId}/forward-to`),
  )) ?? [];

export const pressPcvButton = (
  pcvId: number,
  button: PcvButton,
  body: { remarks?: string; toUserId?: number },
) =>
  request<PcvActionResponse>(
    apiClient.post(`${PCV_WORKFLOW_API}/${pcvId}/${BUTTON_PATH[button]}`, {
      remarks: body.remarks || null,
      ...(button === "submit" || button === "forward" ? { toUserId: body.toUserId ?? null } : {}),
    }),
  );

export const getPcvInbox = async (userId: number): Promise<PcivSubmittedReportsResult> => {
  type Row = PcivInboxReport & { pcvId?: number };
  try {
    const result = await request<{ totalIssuedCount?: number; reports?: Row[] | null } | null>(
      apiClient.get(`${PCV_WORKFLOW_API}/submitted-reports`, { params: { userId } }),
    );
    return {
      totalIssuedCount: result?.totalIssuedCount ?? 0,
      reports: (result?.reports ?? []).map((r) => ({ ...r, pcivId: r.pcvId ?? r.pcivId })),
    };
  } catch (err) {
    if (err instanceof PcvApiError && err.code === 404) return { totalIssuedCount: 0, reports: [] };
    throw err;
  }
};

export const getPcvHistory = async (pcvId: number): Promise<PcivReportTrail[]> => {
  type Row = PcivReportTrail & { pcv_pdf_path?: string | null; pcV_id?: number };
  try {
    const rows = await request<Row[] | null>(
      apiClient.get(`${PCV_WORKFLOW_API}/history`, { params: { pcvId } }),
    );
    return (rows ?? []).map((r) => ({ ...r, pciv_pdf_path: r.pcv_pdf_path ?? r.pciv_pdf_path ?? null }));
  } catch (err) {
    if (err instanceof PcvApiError && err.code === 404) return [];
    throw err;
  }
};

export const pcvFileUrl = (path?: string | null) =>
  path ? `${process.env.NEXT_PUBLIC_BACKEND_API}${path}` : undefined;

export const getPcvCounts = async (): Promise<Partial<PcvOverviewCounts> | undefined> => {
  try {
    return (await request<Partial<PcvOverviewCounts> | null>(apiClient.get(`${PCV_OVERVIEW_API}/counts`))) ?? undefined;
  } catch {
    return undefined;
  }
};

export const getPcvOverviewCounts = async (): Promise<PcvTileCounts | undefined> => {
  const counts = await getPcvCounts();
  return counts && toPcvTileCounts(counts);
};

export const getPcvOverview = async (status: number) =>
  (await request<{ total: number; pcvs: PcvOverviewItem[] | null } | null>(
    apiClient.get(PCV_OVERVIEW_API, { params: { status } }),
  ))?.pcvs ?? [];
