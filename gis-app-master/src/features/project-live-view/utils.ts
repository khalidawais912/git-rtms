import { LegendTone } from "@/components/LegendItem/types";
import { DISTRICT_COORDINATES } from "./constants";
import {
  MediaItem,
  ProjectView,
  ReportFile,
  SourceAttribute,
  SourceDetail,
  SourceGroup,
  SourceProject,
  SourceValue,
  TrendPoint,
} from "./types";

const IMAGE = /\.(jpe?g|png|webp|gif)$/i;
const VIDEO = /\.(mp4|webm|mov|m4v)$/i;
const CRITICAL_PRIORITY = 2;

export const num = (value: unknown) => {
  if (value === null || value === undefined) return undefined;
  const text = String(value).replace(/,/g, "").trim();
  if (!text) return undefined;
  const n = Number(text);
  return Number.isFinite(n) ? n : undefined;
};

const text = (value: unknown) => (value === null || value === undefined ? "" : String(value).trim());

export const toIsoDay = (value?: string | null) => {
  const v = text(value);
  const dmy = /^(\d{2})-(\d{2})-(\d{4})$/.exec(v);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  return v && !Number.isNaN(Date.parse(v)) ? v : undefined;
};

const timeOf = (value?: string) => (value ? Date.parse(value) : NaN);

export const ordinal = (n: number) => {
  const rest = n % 100;
  if (rest >= 11 && rest <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
};

export const toneFromScore = (score: number) =>
  score > 75 ? LegendTone.Good : score > 50 ? LegendTone.Average : score > 25 ? LegendTone.Marginal : LegendTone.Critical;

const toneFromRemark = (remark?: string | null) =>
  Object.values(LegendTone).find((t) => t === text(remark).toLowerCase());

export const ratio = (part?: number, whole?: number) =>
  part !== undefined && whole ? (part / whole) * 100 : undefined;

const groupNamed = (groups: SourceGroup[], name: string) =>
  groups.find((g) => text(g.name).toLowerCase() === name.toLowerCase()) ??
  groups.find((g) => text(g.name).toLowerCase().includes(name.toLowerCase()));

const valueFor = (attr: SourceAttribute | undefined, visitId: number): SourceValue | undefined =>
  attr?.values?.find((v) => v.visitId === visitId) ?? attr?.values?.[0];

const attrValue = (group: SourceGroup | undefined, match: (label: string) => boolean, visitId: number) =>
  valueFor(
    group?.attributes?.find((a) => match(text(a.label).toLowerCase())),
    visitId,
  )?.value;

const allGroups = (groups: SourceGroup[]): SourceGroup[] =>
  groups.flatMap((g) => [g, ...allGroups(g.group ?? [])]);

const cleanPath = (path?: string | null) => {
  const p = text(path);
  return p && p !== "null" ? p : "";
};

const mediaFrom = (
  groups: SourceGroup[],
  pattern: RegExp,
  caption: (attr: SourceAttribute, value: SourceValue, group: SourceGroup) => string,
  dateOf: (value: SourceValue) => string | undefined,
): (MediaItem & { visitId: number })[] => {
  const seen = new Set<string>();
  return allGroups(groups).flatMap((group) =>
    (group.attributes ?? []).flatMap((attr) =>
      (attr.values ?? []).flatMap((value) => {
        const path = cleanPath(value.verificatioContentPath);
        if (!path || !pattern.test(path) || seen.has(path)) return [];
        seen.add(path);
        return [{ path, caption: caption(attr, value, group), date: dateOf(value), visitId: value.visitId }];
      }),
    ),
  );
};

const currentFirst = <T extends { visitId: number }>(items: T[], visitId: number) =>
  [...items.filter((i) => i.visitId === visitId), ...items.filter((i) => i.visitId !== visitId)];

const photoCaption = (attr: SourceAttribute, value: SourceValue, group: SourceGroup) => {
  const label = text(attr.label);
  if (/observation/i.test(label)) return text(value.value) || "Observation";
  if (/annex/i.test(label)) return "Annexure";
  if (/report picture/i.test(label)) return "Report picture";
  return label || text(group.name);
};

const DAY_MS = 86400000;

export const parseCoordinates = (value: unknown): [number, number] | undefined => {
  const nums = text(value).match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  if (nums.length < 2) return undefined;
  const [lat, lng] = nums;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) return undefined;
  return [lat, lng];
};

const fileName = (path: string) => decodeURIComponent(path.split(/[\\/]/).pop() ?? path);

export const buildProjectView = (data: SourceProject, visitId: number): ProjectView => {
  const groups = data.groups ?? [];
  const profile = groupNamed(groups, "Project Profile");
  const main = groupNamed(groups, "Main");
  const eva = groupNamed(groups, "Earned Value Analysis");
  const progress = groupNamed(groups, "Progress Analysis");
  const finance = groupNamed(groups, "Financial Analysis");
  const observations = groupNamed(groups, "Observation & Recommendations");
  const rating = groupNamed(groups, "Monitoring Rating Index");
  const videosGroup = groups.find((g) => /video/i.test(text(g.name)));

  const p = (match: (l: string) => boolean) => attrValue(profile, match, visitId);
  const e = (match: (l: string) => boolean) => num(attrValue(eva, match, visitId));

  const details = (data.detailAnalysis ?? []).filter((d) => d.visitId !== undefined);
  const current: SourceDetail | undefined = details.find((d) => d.visitId === visitId);
  const issued = details
    .filter((d) => d.isIssued !== false || d.visitId === visitId)
    .sort((a, b) => timeOf(toIsoDay(a.visitDate)) - timeOf(toIsoDay(b.visitDate)));
  const upToNow = current ? issued.filter((d) => timeOf(toIsoDay(d.visitDate)) <= timeOf(toIsoDay(current.visitDate))) : issued;
  const visitDates = new Map(details.map((d) => [d.visitId, toIsoDay(d.visitDate)]));

  const ratingValue = num(
    attrValue(
      (rating?.group ?? []).find((g) => /performance/i.test(text(g.name))),
      (l) => l.includes("project rating"),
      visitId,
    ),
  );
  const score = num(current?.overallEarnValue) ?? ratingValue;
  const tone = toneFromRemark(current?.mriRemark) ?? (score !== undefined ? toneFromScore(score) : undefined);

  const plannedStart = toIsoDay(p((l) => l === "planned start date"));
  const actualStart = toIsoDay(p((l) => l === "actual start date"));
  const reHiredText = text(p((l) => l === "re hired date" || l.includes("appointment date")));
  const reHired = toIsoDay(reHiredText);
  const reDelayDays =
    reHired && actualStart ? Math.round((timeOf(reHired) - timeOf(actualStart)) / DAY_MS) : undefined;
  const trend: TrendPoint[] = upToNow.map((d) => ({
    date: toIsoDay(d.visitDate) ?? "",
    planned: num(d.actualPlannedProject),
    achieved: num(d.actualPhysicalProgress),
    financial: num(d.actualFinancialProgress),
  }));
  if (plannedStart && trend.length > 0 && timeOf(plannedStart) < timeOf(trend[0].date)) {
    trend.unshift({ date: plannedStart, planned: 0, achieved: 0, financial: 0 });
  }

  const pcICost = num(p((l) => l === "pc-i cost")) ?? num(data.accumulativePC1Cost);
  const gestation = num(p((l) => l.includes("gestation")));
  const teac = e((l) => l.includes("teac"));
  const eac = e((l) => l === "estimate cost at completion");

  const critical = (observations?.attributes ?? []).flatMap((a) => {
    const v = valueFor(a, visitId);
    return v && text(v.value) && v.priority === CRITICAL_PRIORITY ? [text(v.value)] : [];
  });

  const photos = currentFirst(
    mediaFrom(groups.filter((g) => g !== videosGroup), IMAGE, photoCaption, (v) => visitDates.get(v.visitId)),
    visitId,
  );
  const videos = currentFirst(
    mediaFrom(videosGroup ? [videosGroup] : [], VIDEO, () => "Drone video", (v) => visitDates.get(v.visitId)),
    visitId,
  );

  const reports: ReportFile[] = (data.reports ?? [])
    .map((r) => cleanPath(r.reportPath))
    .filter(Boolean)
    .reverse()
    .map((path) => ({ path, name: fileName(path) }));

  return {
    id: data.id,
    visitId,
    name: text(data.name) || text(attrValue(main, (l) => l === "report name", visitId)) || "Untitled project",
    gsNo: text(p((l) => l === "gs no")),
    location: text(p((l) => l === "location")) || text(current?.location),
    sponsor: text(p((l) => l.startsWith("sponsoring"))) || text(data.sectorName),
    tone,
    score,
    plannedStart,
    plannedEnd: toIsoDay(p((l) => l === "planned end date")),
    actualStart,
    reHired: reHired ?? (reHiredText && !/^[-–]$/.test(reHiredText) ? reHiredText : undefined),
    reDelayDays,
    coordinates: parseCoordinates(data.locationCoordinates),
    officer: text(current?.officerName),
    reportNumber: current ? issued.indexOf(current) + 1 : undefined,
    visitDate: toIsoDay(current?.visitDate) ?? toIsoDay(attrValue(main, (l) => l === "visit date", visitId)),
    reportDate: toIsoDay(attrValue(main, (l) => l === "report date", visitId)) ?? toIsoDay(current?.issuedAt),
    criticalObservations: critical,
    timeOverrun: teac !== undefined && gestation !== undefined ? teac - gestation : undefined,
    costOverrun: eac !== undefined && pcICost !== undefined ? eac - pcICost : undefined,
    spi: e((l) => l.includes("(spi)")),
    cpi: e((l) => l.includes("(cpi)")),
    plannedPhysical: num(attrValue(progress, (l) => l === "planned physical progress", visitId)) ?? num(current?.actualPlannedProject),
    achievedPhysical: num(attrValue(progress, (l) => l === "actual physical progress", visitId)) ?? num(current?.actualPhysicalProgress),
    financialProgress:
      num(attrValue(progress, (l) => l === "actual financial progress", visitId)) ?? num(current?.actualFinancialProgress),
    trend,
    pcICost,
    allocation: num(attrValue(finance, (l) => l === "allocation", visitId)),
    releases: num(attrValue(finance, (l) => l === "releases", visitId)),
    utilization: num(attrValue(finance, (l) => l === "utilization", visitId)),
    capitalCost: num(p((l) => l === "total capital cost")),
    revenueCost: num(p((l) => l === "total revenue cost")),
    videos: videos.map(({ path, caption, date }) => ({ path, caption, date })),
    photos: photos.map(({ path, caption, date }) => ({ path, caption, date })),
    reports,
  };
};

export const fixed = (value?: number, digits = 1) =>
  value === undefined ? "–" : value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const clampPercent = (value?: number) => Math.max(0, Math.min(100, value ?? 0));

export const coordinatesFor = (project: { coordinates?: [number, number]; location: string }) => {
  if (project.coordinates) return project.coordinates;
  const where = project.location.toLowerCase();
  const key = Object.keys(DISTRICT_COORDINATES)
    .sort((a, b) => b.length - a.length)
    .find((k) => where.includes(k.toLowerCase()));
  return key ? DISTRICT_COORDINATES[key] : undefined;
};
