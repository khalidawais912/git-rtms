import { LegendTone } from "@/components/LegendItem/types";
import { LIVE_SAMPLE_VIDEOS, LIVE_SECTIONS } from "./constants";
import { LiveReport, LiveReports, LiveSourceRow } from "./types";

const text = (value: unknown) => (value === null || value === undefined ? "" : String(value).trim());

const optional = (value: unknown) => text(value) || undefined;

export const toLiveReport = (row: LiveSourceRow, tone: LegendTone, index: number): LiveReport => ({
  id: row.id ?? 0,
  visitId: row.visitId ?? 0,
  gsNo: text(row.gSno),
  projectName: text(row.projectName) || "Untitled project",
  department: text(row.sectorName),
  location: text(row.districtName),
  cost: typeof row.cost === "number" ? row.cost : undefined,
  plannedStart: optional(row.plannedStartDate),
  plannedEnd: optional(row.plannedEndDate),
  officer: text(row.userName),
  reportIssued: optional(row.statusDate),
  visitCompleted: optional(row.completedDate),
  visits: row.visitCount ?? 0,
  tone,
  video: LIVE_SAMPLE_VIDEOS[index % LIVE_SAMPLE_VIDEOS.length],
});

const timeOf = (value?: string) => {
  const t = value ? Date.parse(value) : NaN;
  return Number.isNaN(t) ? 0 : t;
};

export const latestFirst = (reports: LiveReport[]) =>
  [...reports].sort((a, b) => timeOf(b.reportIssued) - timeOf(a.reportIssued));

export const matchesSearch = (report: LiveReport, query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [report.projectName, report.gsNo, report.department, report.location, report.officer].some((v) =>
    v.toLowerCase().includes(q),
  );
};

export const emptyReports = (): LiveReports =>
  Object.fromEntries(LIVE_SECTIONS.map((s) => [s.tone, []])) as unknown as LiveReports;

export const formatDay = (value?: string) => {
  if (!value) return "–";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

export const formatCost = (value?: number) =>
  typeof value === "number"
    ? value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "–";

export const formatDuration = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  const s = Math.floor(seconds);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /[a-z]/i.test(w.charAt(0)))
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("") || "–";
