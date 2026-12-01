import { beforeEach, describe, expect, it, vi } from "vitest";
import apiClient from "@/services/client";
import { clearSharedData, loadShared, SHARED_DATA_TTL_MS } from "./useSharedData";

vi.mock("@/services/client", () => ({ default: { get: vi.fn() } }));

const get = vi.mocked(apiClient.get);

beforeEach(() => {
  get.mockReset();
  clearSharedData();
});

describe("loadShared", () => {
  it("sends one request for many callers of the same endpoint", async () => {
    get.mockResolvedValue({ data: { data: [{ id: 1 }] } });
    const answers = await Promise.all(Array.from({ length: 25 }, () => loadShared("/api/District", 1000)));
    expect(get).toHaveBeenCalledTimes(1);
    expect(answers.every((a) => a.length === 1)).toBe(true);
  });

  it("keeps endpoints apart", async () => {
    get.mockResolvedValue({ data: { data: [] } });
    await Promise.all([loadShared("/api/District", 1000), loadShared("/api/Sectors", 1000)]);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it("asks again after the time limit", async () => {
    get.mockResolvedValue({ data: { data: [] } });
    await loadShared("/api/District", 1000);
    await loadShared("/api/District", 1000 + SHARED_DATA_TTL_MS - 1);
    expect(get).toHaveBeenCalledTimes(1);
    await loadShared("/api/District", 1000 + SHARED_DATA_TTL_MS);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it("forgets a failed request so the next caller tries again", async () => {
    get.mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ data: { data: [{ id: 2 }] } });
    await expect(loadShared("/api/District", 1000)).rejects.toThrow("offline");
    await expect(loadShared("/api/District", 1001)).resolves.toEqual([{ id: 2 }]);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it("gives [] when the server sends no list", async () => {
    get.mockResolvedValue({ data: { data: null } });
    await expect(loadShared("/api/District", 1000)).resolves.toEqual([]);
  });
});
