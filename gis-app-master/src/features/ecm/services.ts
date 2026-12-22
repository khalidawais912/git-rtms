import apiClient, { AxiosError } from "@/services/client";
import { ECM_API, PRE_ECM_API } from "@/services/endpoints";
import { BaseResponse } from "@/services/types";
import { toCreatedId, toEligible, toMeetingDetail, toMeetingList, toPreEcmForm } from "./adapters";
import { ECM_API_MISSING, LETTER_DATE_KEY } from "./constants";
import { EcmDecision, EcmKind, EcmRole, EcmStatus, PreEcmFormSlot } from "./enums";
import {
  EcmDecisionInput,
  EcmList,
  EcmMeetingInput,
  EcmStatusFilter,
  EcmStatusInput,
  EcmSummaryRow,
  PreEcmDecisionInput,
  PreEcmFormDates,
} from "./types";

export class EcmApiError extends Error {
  constructor(
    public code: number,
    message: string,
  ) {
    super(message);
    this.name = "EcmApiError";
  }
}

const base = (kind: EcmKind) => (kind === EcmKind.Pre ? PRE_ECM_API : ECM_API);

const request = async (call: Promise<{ data: BaseResponse<unknown> }>): Promise<unknown> => {
  try {
    const { data } = await call;
    if (!data || typeof data !== "object" || !("responseCode" in data)) return data;
    if (data.responseCode === 200) return data.data;
    throw new EcmApiError(data.responseCode, data.responseMessage || "Something went wrong.");
  } catch (err) {
    if (err instanceof EcmApiError) throw err;
    const response = (err as AxiosError<Partial<BaseResponse<unknown>>>).response;
    if (response?.status === 401) throw new EcmApiError(401, "Your session has expired. Please log in again.");
    const message = response?.data?.responseMessage;
    if (!message && (response?.status === 404 || response?.status === 405)) throw new EcmApiError(404, ECM_API_MISSING);
    throw new EcmApiError(response?.data?.responseCode ?? response?.status ?? 0, message ?? "Something went wrong.");
  }
};

export const ecmErrorText = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong.");

const day = (value: string) => value.slice(0, 10);

export const getEcmMeetings = async (kind: EcmKind, role: EcmRole, search = "", status: EcmStatusFilter = "all"): Promise<EcmList> => {
  if (role === EcmRole.Ad) return toMeetingList(await request(apiClient.get(`${base(kind)}/ad`)));
  const params: Record<string, string | number | undefined> = { search: search.trim() || undefined };
  if (kind === EcmKind.Ecm && status !== "all") params.status = status;
  return toMeetingList(await request(apiClient.get(base(kind), { params })));
};

export const getEcmMeeting = async (kind: EcmKind, id: number) => toMeetingDetail(await request(apiClient.get(`${base(kind)}/${id}`)));

export const getEcmEligible = async (kind: EcmKind, id?: number, search = "") =>
  toEligible(
    await request(
      apiClient.get(id ? `${base(kind)}/${id}/eligible-projects` : `${base(kind)}/eligible-projects`, {
        params: { search: search.trim() || undefined },
      }),
    ),
  );

export const createEcmMeeting = async (kind: EcmKind, input: EcmMeetingInput) => {
  const form = new FormData();
  form.append("name", input.name.trim());
  form.append("number", input.number.trim());
  form.append("date", day(input.date));
  if (input.remarks.trim()) form.append("remarks", input.remarks.trim());
  input.projectIds.forEach((id) => form.append("pcivIds", String(id)));
  if (input.minutes) form.append("mom", input.minutes);
  return toCreatedId(await request(apiClient.post(base(kind), form)));
};

export const updateEcmMeeting = async (kind: EcmKind, id: number, input: EcmMeetingInput) =>
  request(
    apiClient.put(`${base(kind)}/${id}`, {
      name: input.name.trim(),
      number: input.number.trim(),
      date: day(input.date),
      remarks: input.remarks.trim() || null,
      pcivIds: input.projectIds,
    }),
  );

export const uploadEcmMom = async (kind: EcmKind, id: number, file: File) => {
  const form = new FormData();
  form.append("file", file);
  return request(apiClient.post(`${base(kind)}/${id}/mom`, form));
};

export const changeEcmStatus = async (kind: EcmKind, id: number, input: EcmStatusInput) =>
  request(
    apiClient.post(`${base(kind)}/${id}/status`, {
      status: input.status,
      ...(input.nextDate ? { nextDate: day(input.nextDate), rescheduleReason: input.rescheduleReason?.trim() } : {}),
      ...(input.remarks ? { remarks: input.remarks.trim() } : {}),
    }),
  );

export const savePreEcmDecision = async (id: number, pcivId: number, input: PreEcmDecisionInput) =>
  request(
    apiClient.post(`${PRE_ECM_API}/${id}/projects/${pcivId}/decision`, {
      status: input.status,
      remarks: input.remarks.trim(),
      ...(input.status === EcmDecision.Deferred ? { deferralReason: input.deferralReason?.trim() } : {}),
    }),
  );

export const saveEcmDecision = async (id: number, pcivId: number, input: EcmDecisionInput) => {
  const form = new FormData();
  form.append("status", String(input.status));
  form.append("decision", input.decision.trim());
  form.append("remarks", input.remarks.trim());
  if (input.status === EcmDecision.Deferred) {
    if (input.deferredAttachment) form.append("deferredAttachment", input.deferredAttachment);
  } else {
    form.append("isSneRequired", String(!!input.isSneRequired));
    if (input.isSneRequired && input.sneType) {
      form.append("sneType", String(input.sneType));
      input.posts.forEach(({ row, file }, i) => {
        form.append(`posts[${i}].postName`, row.postName.trim());
        form.append(`posts[${i}].demandedQuantity`, String(row.demandedQuantity));
        form.append(`posts[${i}].recommendedQuantity`, String(row.recommendedQuantity));
        form.append(`posts[${i}].monthly`, String(row.monthly));
        form.append(`posts[${i}].yearly`, String(row.yearly));
        if (file) form.append(`posts[${i}].attachment`, file);
      });
      input.costHeads.forEach(({ row, file }, i) => {
        form.append(`costHeads[${i}].headName`, row.headName.trim());
        form.append(`costHeads[${i}].demandedCost`, String(row.demandedCost));
        form.append(`costHeads[${i}].recommendedCost`, String(row.recommendedCost));
        form.append(`costHeads[${i}].monthly`, String(row.monthly));
        form.append(`costHeads[${i}].yearly`, String(row.yearly));
        if (file) form.append(`costHeads[${i}].attachment`, file);
      });
    }
  }
  return request(apiClient.post(`${ECM_API}/${id}/projects/${pcivId}/decision`, form));
};

const formUrl = (id: number, pcivId: number) => `${PRE_ECM_API}/${id}/projects/${pcivId}/form`;

export const getPreEcmForm = async (id: number, pcivId: number) => toPreEcmForm(await request(apiClient.get(formUrl(id, pcivId))));

export const savePreEcmFormDates = async (id: number, pcivId: number, dates: PreEcmFormDates) => {
  const body: Record<string, string | null> = {
    efoasSubmissionDate: dates.efoas.submission || null,
    efoasApprovalDate: dates.efoas.approval || null,
    efoasIssuanceDate: dates.efoas.issuance || null,
  };
  Object.entries(LETTER_DATE_KEY).forEach(([slot, key]) => (body[key] = dates.letters[Number(slot) as PreEcmFormSlot] || null));
  return toPreEcmForm(await request(apiClient.put(`${formUrl(id, pcivId)}/dates`, body)));
};

export const uploadPreEcmFormFile = async (id: number, pcivId: number, slot: PreEcmFormSlot, file: File) => {
  const form = new FormData();
  form.append("file", file);
  return toPreEcmForm(await request(apiClient.post(`${formUrl(id, pcivId)}/files/${slot}`, form)));
};

export const removePreEcmFormFile = async (id: number, pcivId: number, slot: PreEcmFormSlot) =>
  toPreEcmForm(await request(apiClient.delete(`${formUrl(id, pcivId)}/files/${slot}`)));

export const setPreEcmFormReady = async (id: number, pcivId: number, isReady: boolean) =>
  toPreEcmForm(await request(apiClient.post(`${formUrl(id, pcivId)}/ready`, { isReady })));

export const getEcmSummary = async (role: EcmRole): Promise<EcmSummaryRow[]> => {
  const list = await getEcmMeetings(EcmKind.Ecm, role, "", EcmStatus.Cleared);
  const rows = list.rows.filter((m) => m.status === EcmStatus.Cleared);
  const details = await Promise.all(rows.map((m) => getEcmMeeting(EcmKind.Ecm, m.id)));
  return details.map((d) => {
    const cleared = d.projectRows.filter((p) => p.decision === EcmDecision.Cleared);
    const sne = cleared.filter((p) => p.isSneRequired);
    return {
      id: d.id,
      name: d.name,
      number: d.number,
      date: d.date,
      projects: d.projects,
      cleared: d.cleared,
      deferred: d.deferred,
      sne: sne.length,
      posts: sne.reduce((n, p) => n + p.posts.reduce((m, r) => m + r.recommendedQuantity, 0), 0),
      recurringCost: sne.reduce((n, p) => n + p.costHeads.reduce((m, r) => m + r.yearly, 0) + p.posts.reduce((m, r) => m + r.yearly, 0), 0),
    };
  });
};
