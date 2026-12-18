import { getPcivDocuments } from "@/features/pciv";
import { ProformaDocument } from "@/features/proformas/adapters";
import apiClient, { AxiosError } from "@/services/client";
import { METHODOLOGY_API } from "@/services/endpoints";
import { BaseResponse } from "@/services/types";
import { toButtons, toDetail, toList, toPdfPath, toPerson, toSteps } from "./adapters";
import { ACTION_PATH } from "./constants";
import { MethodologyAction, MethodologyTab } from "./enums";
import { MethodologyPerson, MethodologyPressBody, RawRecord } from "./types";

export class MethodologyApiError extends Error {
  constructor(
    public code: number,
    message: string,
  ) {
    super(message);
    this.name = "MethodologyApiError";
  }
}

const request = async (call: Promise<{ data: BaseResponse<unknown> }>): Promise<unknown> => {
  try {
    const { data } = await call;
    if (!data || typeof data !== "object" || !("responseCode" in data)) return data;
    if (data.responseCode === 200) return data.data;
    throw new MethodologyApiError(data.responseCode, data.responseMessage || "Something went wrong.");
  } catch (err) {
    if (err instanceof MethodologyApiError) throw err;
    const response = (err as AxiosError<Partial<BaseResponse<unknown>>>).response;
    if (response?.status === 401) throw new MethodologyApiError(401, "Your session has expired. Please log in again.");
    throw new MethodologyApiError(
      response?.data?.responseCode ?? response?.status ?? 0,
      response?.data?.responseMessage ?? "Something went wrong.",
    );
  }
};

export const methodologyErrorText = (err: unknown) =>
  err instanceof MethodologyApiError ? err.message : "Something went wrong.";

export const methodologyErrorCode = (err: unknown) => (err instanceof MethodologyApiError ? err.code : undefined);

export const getMethodologies = async (tab: MethodologyTab, search = "") =>
  toList(
    await request(
      apiClient.get(METHODOLOGY_API, {
        params: { filter: tab === MethodologyTab.All ? undefined : tab, search: search.trim() || undefined },
      }),
    ),
  );

export const getMethodologySummary = async () => toList({ counts: await request(apiClient.get(`${METHODOLOGY_API}/summary`)) }).counts;

export const getMethodology = async (id: number) => toDetail((await request(apiClient.get(`${METHODOLOGY_API}/${id}`))) as RawRecord);

export const getMethodologyButtons = async (id: number) => toButtons(await request(apiClient.get(`${METHODOLOGY_API}/${id}/buttons`)));

export const getMethodologyForwardTargets = async (id: number): Promise<MethodologyPerson[]> => {
  const data = await request(apiClient.get(`${METHODOLOGY_API}/${id}/forward-to`));
  const list = Array.isArray(data) ? data : ((data as RawRecord | null)?.items as unknown[]) ?? [];
  return list.map((p) => toPerson(p)).filter((p): p is MethodologyPerson => !!p && p.userId !== undefined);
};

export const pressMethodologyAction = async (id: number, action: MethodologyAction, body: MethodologyPressBody) =>
  toDetail(
    ((await request(
      apiClient.post(`${METHODOLOGY_API}/${id}/${ACTION_PATH[action]}`, {
        remarks: body.remarks || null,
        ...(action === MethodologyAction.Forward || action === MethodologyAction.Submit ? { toUserId: body.toUserId ?? null } : {}),
      }),
    )) ?? {}) as RawRecord,
  );

export const getMethodologyHistory = async (id: number) => toSteps(await request(apiClient.get(`${METHODOLOGY_API}/${id}/history`)));

export const getMethodologyPdf = async (id: number) => toPdfPath(await request(apiClient.get(`${METHODOLOGY_API}/${id}/preview-pdf`)));

export const getMethodologyDocuments = (pcivId?: number): Promise<ProformaDocument[]> =>
  pcivId ? getPcivDocuments(pcivId).catch(() => []) : Promise.resolve([]);
