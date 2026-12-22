import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useChartReady } from "./hooks";

describe("useChartReady", () => {
  afterEach(() => {
    document.body.classList.remove("app-loading");
    vi.useRealTimers();
  });

  it("waits for the full-screen loader and then the delay", async () => {
    vi.useFakeTimers();
    document.body.classList.add("app-loading");
    const { result } = renderHook(() => useChartReady(500));
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current).toBe(false);
    document.body.classList.remove("app-loading");
    await act(async () => {
      await Promise.resolve();
    });
    act(() => vi.advanceTimersByTime(499));
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(true);
  });
});
