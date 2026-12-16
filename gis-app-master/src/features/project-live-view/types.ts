import { LegendTone } from "@/components/LegendItem/types";
import { Attributes, DetailedAnalysis, Groups, SingleProjectDashboard } from "@/app/projects-live-view/types";
import { ReactNode } from "react";

export type SourceValue = Attributes["values"][number];

export type SourceAttribute = Attributes;

export type SourceGroup = Groups;

export type SourceDetail = Partial<DetailedAnalysis> & {
  visitId?: number;
  issuedAt?: string | null;
  isIssued?: boolean;
  mriRemark?: string | null;
};

export type SourceReport = { reportPath?: string | null; issueDate?: string | null; visitDate?: string | null };

export type SourceProject = Omit<SingleProjectDashboard, "detailAnalysis" | "reports"> & {
  detailAnalysis?: SourceDetail[] | null;
  reports?: SourceReport[] | null;
};

export interface TrendPoint {
  date: string;
  planned?: number;
  achieved?: number;
  financial?: number;
}

export interface MediaItem {
  path: string;
  caption: string;
  date?: string;
}

export interface ReportFile {
  path: string;
  name: string;
}

export interface ProjectView {
  id: number;
  visitId: number;
  name: string;
  gsNo: string;
  location: string;
  sponsor: string;
  tone?: LegendTone;
  score?: number;
  plannedStart?: string;
  plannedEnd?: string;
  officer: string;
  reportNumber?: number;
  visitDate?: string;
  reportDate?: string;
  criticalObservations: string[];
  timeOverrun?: number;
  costOverrun?: number;
  spi?: number;
  cpi?: number;
  plannedPhysical?: number;
  achievedPhysical?: number;
  financialProgress?: number;
  trend: TrendPoint[];
  pcICost?: number;
  allocation?: number;
  releases?: number;
  utilization?: number;
  capitalCost?: number;
  revenueCost?: number;
  videos: MediaItem[];
  photos: MediaItem[];
  reports: ReportFile[];
}

export interface ProjectLiveViewProps {
  id: number;
  visitId: number;
}

export interface ProjectViewProps {
  project: ProjectView;
}

export interface PanelProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  aside?: ReactNode;
  children: ReactNode;
}

export interface MeterProps {
  label: ReactNode;
  value: ReactNode;
  percent: number;
  tone: string;
  note?: ReactNode;
}

export interface GaugeZone {
  tone: LegendTone;
  from: number;
  to: number;
}

export interface GaugeProps {
  score: number;
  tone: LegendTone;
}

export interface ProjectHeaderProps {
  project: ProjectView;
  dark: boolean;
  onTheme: () => void;
  fullscreen: boolean;
  onFullscreen: () => void;
}

export interface VideoThumbProps {
  video: MediaItem;
  active: boolean;
  onSelect: () => void;
}

export interface IndexCardProps {
  title: string;
  value?: number;
  okText: string;
  badText: string;
  hint: string;
}
