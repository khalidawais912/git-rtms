import type { FilterData, Program } from "@/features/monitoring-dashboard/types";
import { LiveQuery, LiveSearchParams } from "./types";

export const LIVE_STREAMING_PATH = "/projects-live-view";

export const DEFAULT_LIVE_QUERY: LiveQuery = { program: "cmInitiative", filters: [] };

export const liveStreamingHref = (program: Program, filters: FilterData[]) => {
  const q = new URLSearchParams({ program });
  if (filters.length > 0) q.set("filters", JSON.stringify(filters));
  return `${LIVE_STREAMING_PATH}?${q.toString()}`;
};

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);

const isFilter = (value: unknown): value is FilterData =>
  !!value &&
  typeof (value as FilterData).filterIdentifier === "string" &&
  typeof (value as FilterData).filterValues === "string";

const parseFilters = (raw?: string): FilterData[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isFilter) : [];
  } catch {
    return [];
  }
};

export const readLiveQuery = (params: LiveSearchParams = {}): LiveQuery => ({
  program: first(params.program) === "adp" ? "adp" : "cmInitiative",
  filters: parseFilters(first(params.filters)),
});
