import apiClient, { AxiosError } from "@/services/client";
import { AGENCIES_API } from "@/services/endpoints";
import { BaseResponse } from "@/services/types";
import { AgencyNode } from "./types";

export class AgencyApiError extends Error {
  constructor(
    public code: number,
    message: string,
  ) {
    super(message);
    this.name = "AgencyApiError";
  }
}

const request = async <T>(call: Promise<{ data: BaseResponse<T> }>): Promise<T> => {
  try {
    const { data } = await call;
    if (data.responseCode === 200) return data.data;
    throw new AgencyApiError(data.responseCode, data.responseMessage);
  } catch (err) {
    if (err instanceof AgencyApiError) throw err;
    const response = (err as AxiosError<Partial<BaseResponse<unknown>>>).response;
    if (response?.status === 401) {
      throw new AgencyApiError(401, "Your session has expired. Please log in again.");
    }
    if (response?.status === 404) {
      throw new AgencyApiError(404, "Agencies are not available on the server yet.");
    }
    throw new AgencyApiError(
      response?.data?.responseCode ?? response?.status ?? 0,
      response?.data?.responseMessage ?? "Something went wrong.",
    );
  }
};

const normalize = (nodes: AgencyNode[] | null): AgencyNode[] =>
  (nodes ?? []).map((node) => ({
    ...node,
    agencyName: node.agencyName ?? "",
    children: normalize(node.children ?? null),
  }));

export const canManageAgencies = () => request<boolean>(apiClient.get(`${AGENCIES_API}/can-manage`));

export const getAgencyTree = async () =>
  normalize(await request<AgencyNode[] | null>(apiClient.get(AGENCIES_API)));

export const getMainAgencies = async () =>
  normalize(await request<AgencyNode[] | null>(apiClient.get(`${AGENCIES_API}/main`)));

export const getAgencyChildren = async (parentId: number) =>
  normalize(await request<AgencyNode[] | null>(apiClient.get(`${AGENCIES_API}/${parentId}/children`)));

export const getAgency = (id: number) => request<AgencyNode>(apiClient.get(`${AGENCIES_API}/${id}`));

export const createAgency = (agencyName: string, parentAgencyId: number | null) =>
  request<AgencyNode>(
    apiClient.post(AGENCIES_API, { agencyName: agencyName.trim(), parentAgencyId }),
  );

export const renameAgency = (id: number, agencyName: string) =>
  request<AgencyNode>(apiClient.put(`${AGENCIES_API}/${id}`, { agencyName: agencyName.trim() }));

export const deleteAgency = (id: number) =>
  request<number>(apiClient.delete(`${AGENCIES_API}/${id}`));
