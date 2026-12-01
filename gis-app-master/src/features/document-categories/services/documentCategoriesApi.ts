import apiClient, { AxiosError } from "@/services/client";
import { DOCUMENT_CATEGORY_API } from "@/services/endpoints";
import { BaseResponse } from "@/services/types";
import { DocumentCategoryNode } from "../types";
 
export class DocumentCategoryApiError extends Error {
  constructor(
    public code: number,
    message: string,
  ) {
    super(message);
    this.name = "DocumentCategoryApiError";
  }
}

const request = async <T>(call: Promise<{ data: BaseResponse<T> }>): Promise<T> => {
  try {
    const { data } = await call;
    if (data.responseCode === 200) return data.data;
    throw new DocumentCategoryApiError(data.responseCode, data.responseMessage);
  } catch (err) {
    if (err instanceof DocumentCategoryApiError) throw err;
    const response = (err as AxiosError<Partial<BaseResponse<unknown>>>).response;
    if (response?.status === 401) {
      throw new DocumentCategoryApiError(401, "Your session has expired. Please log in again.");
    }
    if (response?.status === 404) {
      throw new DocumentCategoryApiError(
        404,
        "Document categories are not available on the server yet.",
      );
    }
    throw new DocumentCategoryApiError(
      response?.data?.responseCode ?? response?.status ?? 0,
      response?.data?.responseMessage ?? "Something went wrong.",
    );
  }
};

export const canManageDocumentCategories = () =>
  request<boolean>(apiClient.get(`${DOCUMENT_CATEGORY_API}/can-manage`));

const normalize = (nodes: DocumentCategoryNode[] | null): DocumentCategoryNode[] =>
  (nodes ?? []).map((node) => ({
    ...node,
    docCategoryName: node.docCategoryName ?? "",
    children: normalize(node.children),
  }));

export const getDocumentCategories = async () =>
  normalize(
    await request<DocumentCategoryNode[] | null>(apiClient.get(DOCUMENT_CATEGORY_API)),
  );

export const createDocumentCategory = (
  docCategoryName: string,
  parentId: number | null,
  requiredFor?: string[] | string,
) =>
  request<DocumentCategoryNode>(
    apiClient.post(DOCUMENT_CATEGORY_API, {
      docCategoryName: docCategoryName.trim(),
      parentId,
      ...(requiredFor !== undefined && { requiredFor }),
    }),
  );

export const setRequiredFor = (id: number, requiredFor: string[] | string | null) =>
  request<DocumentCategoryNode>(
    apiClient.put(`${DOCUMENT_CATEGORY_API}/${id}/required-for`, { requiredFor }),
  );

export const renameDocumentCategory = (id: number, docCategoryName: string) =>
  request<unknown>(
    apiClient.put(`${DOCUMENT_CATEGORY_API}/${id}`, {
      docCategoryName: docCategoryName.trim(),
    }),
  );

export const deleteDocumentCategory = (id: number) =>
  request<unknown>(apiClient.delete(`${DOCUMENT_CATEGORY_API}/${id}`));
