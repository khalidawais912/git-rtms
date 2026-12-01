import type { ProjectsList } from "@/app/dashboard/components/ProjectsTable/ProjectsTable";
import type { DistrictProjects, Filter, FilterData } from "@/app/dashboard/types";

export type { DistrictProjects, Filter, FilterData, ProjectsList };

export type Program = "cmInitiative" | "adp";

export interface DistrictList {
  id: number;
  districtName: string;
  divisionName: string;
  latitude: string;
  longitude: string;
  approved: number;
  unApproved: number;
  dropped: number;
  good: number;
  average: number;
  marginal?: number;
  crtical: number;
}

export interface RatingBandInfo {
  band: 0 | 1 | 2 | 3;
  color: "Green" | "Yellow" | "Orange" | "Red";
  colorHex: string;
  textColorHex: string;
  pointsCriteria: string;
  remark: string;
}

export interface MainDashboard {
  totalProjects: number;
  monitoredProjects: number;
  inProcessProjects: number;
  defineLimitProjects: number;
  needConsidrationProjects: number;
  marginalProjects?: number;
  criticalProjects: number;
  mriLegend?: RatingBandInfo[];
  approvedCost: number;
  expenditure: number;
  progress: number;
  noofProject: number;
  noofProjectUmbrella?: number;
  noofProjectSingle?: number;
  approved: number;
  unapproved: number;
  dropped: number;
  umbralla: number;
  single: number;
  utilization20t080: number;
  a0to200: number;
  a200to400: number;
  a400to800: number;
  a800to1000: number;
  a100above: number;
  cost800MAndAbove?: number;
  cost800MAndAboveUtilization20Plus?: number;
  projectslist: null;
  disitrictlist: DistrictList[];
  officerReports: {
    issued: number;
    approved: number;
    submitted: number;
    referBack: number;
    completed: number;
    scheduled: number;
    cancelled: number;
  };
}

export type ColumnSet =
  | "cmAdp"
  | "cmInitiative"
  | "utilization"
  | "noOfProjects"
  | "reports"
  | "visits";

export interface ProjectsModalConfig {
  modalId: string;
  status: string;
  label: string;
  columns: ColumnSet;
  rows?: "raw" | "withUtilization" | "utilization";
  source?: "800M" | "800MUtil20";
  allowLink?: boolean;
  addToVisitPlan?: boolean;
}
