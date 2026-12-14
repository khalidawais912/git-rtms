import type { ProjectsList } from "@/app/dashboard/components/Evaluation/types";
import { PcivApiError } from "@/features/pciv";
import apiClient, { AxiosError } from "@/services/client";
import { EVALUATION_MAIN_DASHBOARD, EVALUATION_MAIN_DASHBOARD_API } from "@/services/endpoints";

export const SECRETARY_ROLE = "administrative secretary";

export const isSecretaryRole = (role?: string | null) => role?.trim().toLowerCase() === SECRETARY_ROLE;

export type SecretaryListFilter =
  | "all"
  | "submitted"
  | "inprocess"
  | "assigned"
  | "referredback"
  | "withsecretary"
  | "withdgme"
  | "cancelled";

export enum EvaluationDashboardType {
  Evaluation = "evaluation",
  Impact = "impact",
}

export const withDashboardType = (url: string, type = EvaluationDashboardType.Evaluation) =>
  type === EvaluationDashboardType.Evaluation ? url : `${url}${url.includes("?") ? "&" : "?"}dashboardType=${type}`;

export type EvaluationListFilter =
  | "all"
  | "submitted"
  | "inprogress"
  | "readyforevaluation"
  | "referredback"
  | "evaluated"
  | "umbrella"
  | "single"
  | "successful"
  | "partial"
  | "marginal"
  | "notsuccessful";

export interface PcivSecretaryListItem {
  pcivId: number;
  evaluationProjectId: number | null;
  projectName: string | null;
  gsNo: string | null;
  status: number;
  statusName: string | null;
  isSne: boolean;
  sectorId?: number | null;
  sectorName?: string | null;
  cost?: number | null;
  city?: string | null;
  districtId: number | null;
  districtName: string | null;
  divisionId?: number | null;
  divisionName?: string | null;
  latitude: string | null;
  longitude: string | null;
  submissionDate: string | null;
  sponsoringAgencyName: string | null;
  executingAgencyName: string | null;
  hasEvaluation: boolean;
  isAssignedToEvaluator: boolean;
  visitCount: number;
  maxEri: number | null;
}

interface ListBody<T> {
  responseCode?: number | null;
  responseMessage?: string | null;
  data?: T[] | null;
}

export const listRows = <T>(body: ListBody<T> | null | undefined): T[] => {
  const code = body?.responseCode;
  if (code && code !== 200) throw new PcivApiError(code, body?.responseMessage || "Something went wrong.");
  return body?.data ?? [];
};

const getList = async <T>(url: string): Promise<T[]> => {
  try {
    const { data } = await apiClient.get<ListBody<T>>(url);
    return listRows(data);
  } catch (err) {
    if (err instanceof PcivApiError) throw err;
    const response = (err as AxiosError<ListBody<T>>).response;
    if (response?.status === 401) throw new PcivApiError(401, "Your session has expired. Please log in again.");
    throw new PcivApiError(
      response?.data?.responseCode ?? response?.status ?? 0,
      response?.data?.responseMessage || "Something went wrong.",
    );
  }
};

export const getSecretaryList = (filter: SecretaryListFilter) =>
  getList<PcivSecretaryListItem>(`${EVALUATION_MAIN_DASHBOARD}/projects?filter=${filter}`);

export const getEvaluationList = (filter: EvaluationListFilter, type = EvaluationDashboardType.Evaluation) =>
  getList<ProjectsList>(withDashboardType(`${EVALUATION_MAIN_DASHBOARD_API}/GetProjectsListByStatus?filter=${filter}`, type));
