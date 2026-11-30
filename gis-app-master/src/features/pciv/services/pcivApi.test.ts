import { beforeEach, describe, expect, it, vi } from "vitest";
import apiClient from "@/services/client";
import { flattenPcivDocuments, getPcivDocuments, PcivApiError } from "./pcivApi";

vi.mock("@/services/client", () => ({ default: { get: vi.fn(), post: vi.fn() } }));

const get = vi.mocked(apiClient.get);

const file = (path: string) => ({
  fileId: 1,
  filePath: path,
  fileExtension: ".pdf",
  fileSizeBytes: 126401,
  uploadedAt: "2026-11-27T09:16:21",
});

const response = {
  pcivId: 295,
  documentTypes: [
    {
      mainCategoryId: 11,
      name: "Admin Approval",
      subCategories: [
        {
          subCategoryId: 13,
          name: "AA",
          documents: [
            { documentId: 1, name: "AA Original", isUploaded: true, currentFile: file("/upload/a.pdf") },
            { documentId: 2, name: "AA Revised", isUploaded: false, currentFile: null },
          ],
        },
      ],
    },
    { mainCategoryId: 10, name: "PDWP", subCategories: [{ subCategoryId: 18, name: "Minutes", documents: [] }] },
  ],
};

beforeEach(() => get.mockReset());

describe("PC-IV documents", () => {
  it("flattens to the uploaded documents with their category", () => {
    expect(flattenPcivDocuments(response)).toEqual([
      {
        id: 1,
        name: "AA Original",
        category: "Admin Approval › AA",
        path: "/upload/a.pdf",
        fileType: "pdf",
        sizeBytes: 126401,
        uploadedAt: "2026-11-27T09:16:21",
      },
    ]);
  });

  it("gives [] for no data", () => {
    expect(flattenPcivDocuments(null)).toEqual([]);
    expect(flattenPcivDocuments({ pcivId: 1 })).toEqual([]);
  });

  it("getPcivDocuments asks for the PC-IV's documents", async () => {
    get.mockResolvedValue({ data: { responseCode: 200, responseMessage: "Success", data: response } });
    await expect(getPcivDocuments(295)).resolves.toHaveLength(1);
    expect(get).toHaveBeenCalledWith("/api/pciv/295/documents");
  });

  it("passes on the server's refusal (403 in responseCode)", async () => {
    get.mockResolvedValue({
      data: { responseCode: 403, responseMessage: "Only users of this PC-IV's department", data: null },
    });
    await expect(getPcivDocuments(295)).rejects.toBeInstanceOf(PcivApiError);
  });
});
