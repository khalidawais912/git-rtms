import { buildFilters } from "@/features/monitoring-dashboard/constants";
import { fetchProjectsByStatus } from "@/features/monitoring-dashboard/services";
import { LIVE_SECTIONS } from "./constants";
import { LiveQuery, LiveReports, LiveSourceRow } from "./types";
import { emptyReports, latestFirst, toLiveReport } from "./utils";

export const fetchLiveReports = async ({ program, filters }: LiveQuery): Promise<LiveReports> => {
  const body = buildFilters(program, filters);
  const results = await Promise.allSettled(LIVE_SECTIONS.map((s) => fetchProjectsByStatus(s.status, body)));
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length === results.length) throw (failed[0] as PromiseRejectedResult).reason;

  const reports = emptyReports();
  LIVE_SECTIONS.forEach((section, i) => {
    const result = results[i];
    const rows = result.status === "fulfilled" && Array.isArray(result.value) ? result.value : [];
    reports[section.tone] = latestFirst(
      rows.map((row, j) => toLiveReport(row as LiveSourceRow, section.tone, j)),
    );
  });
  return reports;
};
