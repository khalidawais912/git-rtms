import { LegendTone } from "@/components/LegendItem/types";
import { Attributes, DetailedAnalysis, Groups, SingleProjectDashboard } from "@/app/projects-live-view/types";
import { ReactNode } from "react";
import { PopupMotion, ProgressTone } from "./enums";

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
  actualStart?: string;
  reHired?: string;
  reDelayDays?: number;
  coordinates?: [number, number];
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

export interface CardProps {
  name: string;
  title: string;
  className?: string;
  popupWidth?: string;
  popupScale?: number;
  popupMotion?: PopupMotion;
  head?: (big: boolean) => ReactNode;
  centerTitle?: boolean;
  children: (big: boolean) => ReactNode;
}

export interface ChartProps {
  project: ProjectView;
  big: boolean;
}

export interface VideoCardProps {
  project: ProjectView;
  video: MediaItem;
  sample: boolean;
}

export interface DroneStripProps {
  project: ProjectView;
  videos: MediaItem[];
  index: number;
  onSelect: (index: number) => void;
}

export interface VideoThumbProps {
  video: MediaItem;
  onSelect: () => void;
}

export interface LocationMapProps {
  position: [number, number];
  label: string;
}

export interface KeyChipProps {
  color?: string;
  children: ReactNode;
}

export interface ProgressRowProps {
  label: string;
  value?: number;
  tone: ProgressTone;
}

export interface FactProps {
  label: string;
  value: string;
}
