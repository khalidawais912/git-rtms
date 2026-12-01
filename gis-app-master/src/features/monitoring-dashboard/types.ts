import type { ProjectsList } from "@/app/dashboard/components/ProjectsTable/ProjectsTable";
import type { DistrictProjects, Filter, FilterData } from "@/app/dashboard/types";

export type { DistrictProjects, Filter, FilterData, ProjectsList };

/** Programme switch at the top of the dashboard */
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
  /** Reports with MRI above 25 and up to 50 (band 1, Orange); sent since 2026-11-30 */
  marginal?: number;
  crtical: number;
}

/** One MRI rating band, highest first in MainDashboard.mriLegend */
export interface RatingBandInfo {
  /** 0 Red, 1 Orange, 2 Yellow, 3 Green */
  band: 0 | 1 | 2 | 3;
  color: "Green" | "Yellow" | "Orange" | "Red";
  colorHex: string;
  textColorHex: string;
  pointsCriteria: string;
  remark: string;
}

/** Response of POST /api/MainDashboard (field names, typos included, come from the backend) */
export interface MainDashboard {
  totalProjects: number;
  monitoredProjects: number;
  inProcessProjects: number;
  defineLimitProjects: number;
  needConsidrationProjects: number;
  /** MRI above 25 and up to 50 (Marginal, Orange); list: GetProjectsListByStatus?status=Marginal */
  marginalProjects?: number;
  criticalProjects: number;
  /** The four MRI bands (Good > 75, Average > 50, Marginal > 25, Critical ≤ 25), highest first */
  mriLegend?: RatingBandInfo[];
  approvedCost: number;
  expenditure: number;
  progress: number;
  noofProject: number;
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
  /** Projects with PC-I cost ≥ 800M (800.000 included); list: POST MainDashboard/Projects800MAndAbove */
  cost800MAndAbove?: number;
  /** Of those, utilization ≥ 20%; list: POST MainDashboard/Projects800MAndAboveUtilization20 */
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

/** Which column set a projects table shows */
export type ColumnSet =
  | "cmAdp"
  | "cmInitiative"
  | "utilization"
  | "noOfProjects"
  | "reports"
  | "visits";

/** One card that opens the projects table for a status */
export interface ProjectsModalConfig {
  modalId: string;
  status: string;
  label: string;
  columns: ColumnSet;
  /** Table rows: the raw list, all rows with utilPercent, or only the rows with 20% or more used */
  rows?: "raw" | "withUtilization" | "utilization";
  /** Load the list from the 800M+ APIs instead of GetProjectsListByStatus: all 800M+ or those with util. ≥ 20% */
  source?: "800M" | "800MUtil20";
  allowLink?: boolean;
  /** Adds an "Add to Visit Plan" button to each row (monitoring temp tour plan) */
  addToVisitPlan?: boolean;
}
