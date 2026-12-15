import { LegendTone } from "@/components/LegendItem/types";
import type { FilterData, Program, ProjectsList } from "@/features/monitoring-dashboard/types";

export type LiveFilter = LegendTone | "all";

export interface LiveSectionConfig {
  tone: LegendTone;
  title: string;
  range: string;
  status: string;
}

export type LiveSourceRow = Partial<ProjectsList> & {
  plannedStartDate?: string | null;
  plannedEndDate?: string | null;
};

export interface LiveReport {
  id: number;
  visitId: number;
  gsNo: string;
  projectName: string;
  department: string;
  location: string;
  cost?: number;
  plannedStart?: string;
  plannedEnd?: string;
  officer: string;
  reportIssued?: string;
  visitCompleted?: string;
  visits: number;
  tone: LegendTone;
  video: string;
}

export type LiveReports = Record<LegendTone, LiveReport[]>;

export interface ToneIconProps {
  tone: LegendTone;
  size?: number;
}

export interface StreamCardProps {
  report: LiveReport;
}

export interface StatusSectionProps {
  section: LiveSectionConfig;
  reports: LiveReport[];
  expanded: boolean;
  onToggle: () => void;
}

export interface LiveToolbarProps {
  query: string;
  onQuery: (query: string) => void;
  filter: LiveFilter;
  onFilter: (filter: LiveFilter) => void;
  counts: Record<LegendTone, number>;
}

export interface LiveStreamingFlag {
  enabled: boolean;
  roles: string[];
  users: string[];
}

export interface LiveQuery {
  program: Program;
  filters: FilterData[];
}

export interface LiveSearchParams {
  program?: string | string[];
  filters?: string | string[];
}

export interface LiveStreamingProps {
  query?: LiveQuery;
}
