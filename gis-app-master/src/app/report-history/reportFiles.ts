import { APPROVED, REFERBACK, SUBMITTED } from "@/constants/statuses";
import { DRONE_VIDEOS_API } from "@/services/endpoints";

export interface ReportFile {
  id: string;
  name: string;
  path: string;
  note?: string;
  local?: boolean;
  stream?: string;
}

export const fileUrl = (file: ReportFile, backendUrl: (path: string) => string) =>
  file.local ? file.path : backendUrl(file.path);

export const SAMPLE_VIDEOS: ReportFile[] = [
  {
    id: "video-sample",
    name: "Drone video (sample)",
    path: "/video/sample-drone.mp4",
    note: "Sample video · none uploaded for this visit yet",
    local: true,
  },
  {
    id: "video-sample-cardiology",
    name: "Nawaz Cardiology (sample)",
    path: "/video/sample-nawaz-cardiology.mp4",
    note: "Sample video · none uploaded for this visit yet",
    local: true,
  },
];

export type FileKind = "pdf" | "image" | "video" | "other";

interface AttributeValue {
  id?: number;
  value?: string | null;
  verificatioContentPath?: string | null;
}

interface Attribute {
  label?: string | null;
  values?: AttributeValue[] | null;
}

export interface ProjectGroup {
  name?: string | null;
  attributes?: Attribute[] | null;
  group?: ProjectGroup[] | null;
}

const fileName = (path: string) => path.split("/").pop() ?? path;

export const fileKind = (path: string): FileKind => {
  const ext = path.split("?")[0].split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return "pdf";
  if (["jpg", "jpeg", "png", "gif", "webp", "bmp"].includes(ext)) return "image";
  if (["mp4", "webm", "mov", "m4v", "ogg"].includes(ext)) return "video";
  return "other";
};

const attributesOf = (group: ProjectGroup): Attribute[] => [
  ...(group.attributes ?? []),
  ...(group.group ?? []).flatMap(attributesOf),
];

const filesOfGroup = (groups: ProjectGroup[] | undefined, match: RegExp, prefix: string): ReportFile[] => {
  const group = groups?.find((g) => match.test(g.name ?? ""));
  if (!group) return [];
  return attributesOf(group).flatMap((a, i) =>
    (a.values ?? [])
      .filter((v) => v.verificatioContentPath?.trim())
      .map((v, j) => ({
        id: `${prefix}-${v.id ?? `${i}-${j}`}`,
        name: v.value?.trim() || a.label?.trim() || fileName(v.verificatioContentPath!),
        path: v.verificatioContentPath!.trim(),
        note: fileName(v.verificatioContentPath!),
      })),
  );
};

export const annexFiles = (groups?: ProjectGroup[]) => filesOfGroup(groups, /annex/i, "annex");

export const videoFiles = (groups?: ProjectGroup[]) => filesOfGroup(groups, /video/i, "video");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const issuedName = (path: string, n: number) => {
  const m = path.match(/\/(\d{4})-(\d{4})\/([A-Za-z]{3})\//);
  const month = m ? MONTHS.findIndex((x) => x.toLowerCase() === m[3].toLowerCase()) : -1;
  if (!m || month < 0) return `Issued Report ${n}`;
  return `Issued Report · ${MONTHS[month]} ${month >= 6 ? m[1] : m[2]}`;
};

export const issuedFiles = (reports: { reportPath?: string | null }[] | undefined, currentPath?: string) =>
  (reports ?? [])
    .map((r) => r.reportPath?.trim() ?? "")
    .filter((p, i, all) => p && p !== currentPath && all.indexOf(p) === i)
    .map((path, i) => ({ id: `issued-${i}`, name: issuedName(path, i + 1), path, note: fileName(path) }));

export const nextStatus = (role: string, status: number, isReferback: boolean) => {
  if (role === "deputy director" && status === SUBMITTED && !isReferback) return SUBMITTED;
  if (role === "deputy director" && status === SUBMITTED && isReferback) return REFERBACK;
  if (role === "deputy director" && status === APPROVED) return APPROVED;
  if (role === "director" && status === SUBMITTED && !isReferback) return SUBMITTED;
  if (role === "director" && status === SUBMITTED && isReferback) return REFERBACK;
  if (role === "director" && status === REFERBACK && isReferback) return REFERBACK;
  if (role === "director" && status === APPROVED) return APPROVED;
  if (role === "department head" && status === SUBMITTED && !isReferback) return APPROVED;
  if (role === "department head" && status === SUBMITTED && isReferback) return REFERBACK;
  if (role === "deputy director" && status === REFERBACK && isReferback) return REFERBACK;
  if (role === "deputy director" && isReferback) return REFERBACK;
  if (role === "director" && isReferback) return REFERBACK;
  return APPROVED;
};

type Row = Record<string, unknown>;

const firstText = (row: Row, keys: string[]) => {
  for (const k of keys) {
    const v = row[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
};

const shortDate = (value: string) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

export const dateTime = (value: string) => {
  const day = shortDate(value);
  if (!day || !/T\d{2}:\d{2}/.test(value)) return day;
  const d = new Date(value);
  const h = d.getHours();
  return `${day}, ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export const issuedFromApi = (body: unknown, currentPath?: string): ReportFile[] => {
  const data = (body as { data?: unknown } | null)?.data ?? body;
  const list = Array.isArray(data)
    ? data
    : ((data as { reports?: unknown; items?: unknown } | null)?.reports ??
      (data as { items?: unknown } | null)?.items);
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  return (list as Row[]).flatMap((row, i) => {
    const path = firstText(row, ["reportPath", "pdfPath", "filePath", "path"]);
    if (!path || path === currentPath || seen.has(path)) return [];
    seen.add(path);
    const issuedOn = firstText(row, ["issuedAt", "issuanceDate", "issueDate", "issuedDate", "issuedOn"]);
    const visit = typeof row.visitNumber === "number" ? `Issued Report · Visit ${row.visitNumber}` : "";
    return [
      {
        id: `issued-${row.trailId ?? row.id ?? i}`,
        name: firstText(row, ["title", "name", "reportName"]) || visit || issuedName(path, seen.size),
        path,
        note: [issuedOn && `Issued ${dateTime(issuedOn)}`, firstText(row, ["officerName"]) || fileName(path)]
          .filter(Boolean)
          .join(" · "),
      },
    ];
  });
};

interface VisitDocument {
  documentId?: number;
  name?: string | null;
  filePath?: string | null;
  uploadedAt?: string | null;
  uploadedByName?: string | null;
}

export const visitDocuments = (body: unknown, visitId: number): ReportFile[] => {
  const visits = (body as { data?: { visits?: { visitId?: number; documents?: VisitDocument[] }[] } } | null)?.data
    ?.visits;
  const docs = visits?.find((v) => v.visitId === visitId)?.documents ?? [];
  return docs
    .filter((d) => d.filePath?.trim())
    .map((d, i) => ({
      id: `doc-${d.documentId ?? i}`,
      name: d.name?.trim() || fileName(d.filePath!),
      path: d.filePath!.trim(),
      note:
        [d.uploadedAt && `Uploaded ${shortDate(d.uploadedAt)}`, d.uploadedByName?.trim()].filter(Boolean).join(" · ") ||
        fileName(d.filePath!),
    }));
};

export const MONITORING_DRONE_CATEGORY = "m";

export const isMonitoringReport = (reportType: number) => reportType === 1;

interface DroneVideo {
  id?: number;
  url?: string | null;
  filePath?: string | null;
  originalFileName?: string | null;
  fileSizeBytes?: number | null;
  uploadedAt?: string | null;
  uploadedByName?: string | null;
}

const fileSize = (bytes?: number | null) => {
  if (!bytes || bytes <= 0) return "";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

export const droneVideoFiles = (body: unknown): ReportFile[] => {
  const data = (body as { data?: unknown } | null)?.data;
  if (!Array.isArray(data)) return [];
  return (data as DroneVideo[]).flatMap((v, i) => {
    const path = (v.url || v.filePath)?.trim();
    if (!path) return [];
    return [
      {
        id: `drone-${v.id ?? i}`,
        name: v.originalFileName?.trim() || fileName(path),
        path,
        note:
          [v.uploadedAt && `Uploaded ${dateTime(v.uploadedAt)}`, v.uploadedByName?.trim(), fileSize(v.fileSizeBytes)]
            .filter(Boolean)
            .join(" · ") || fileName(path),
        stream: v.id != null ? `${DRONE_VIDEOS_API}/${v.id}/content?category=${MONITORING_DRONE_CATEGORY}` : undefined,
      },
    ];
  });
};

const RANK =/^(assistant|deputy|additional|director|general|secretary|chief|managing|provincial|project)$/i;

export const shortDesignation = (designation?: string | null) => {
  const text = designation?.replace(/\(.*?\)/g, "").trim() ?? "";
  const words = text.split(/[\s,/_]+/).filter((w) => /^[A-Za-z]/.test(w) && !/^(of|and|the|for)$/i.test(w));
  const end = words.findIndex((w) => !RANK.test(w));
  const rank = end < 0 ? words : words.slice(0, end);
  const use = rank.length > 1 ? rank : words;
  return use.length > 1 ? use.map((w) => w[0].toUpperCase()).join("") : text;
};

export const officerName = (user?: { fullName?: string | null; designation?: string | null } | null) => {
  const inBrackets = user?.designation?.match(/\(([^)]*\bBS-?\s*\d+[^)]*)\)/i)?.[1];
  const name = inBrackets?.replace(/,?\s*\bBS-?\s*\d+\b/i, "").trim();
  return name || user?.fullName?.trim() || "";
};
