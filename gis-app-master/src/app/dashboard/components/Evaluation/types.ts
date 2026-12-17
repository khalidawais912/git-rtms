import { LegendShape } from "@/components/LegendItem/types";
import { Dispatch, SetStateAction } from "react";

export interface DistrictList {
  id: number;
  districtName: string;
  divisionName: string;
  latitude: string;
  longitude: string;
  submittedPCIVs: number;
  visitedPCIVs: number;
  notVisitedPCIvs: number;
  successful: number;
  partiallySuccessful: number;
  marginallySuccessful?: number;
  notSuccessful: number;
}

export interface EvaluatedProjectMapItem {
  evaluationProjectId: number;
  pcivId: number | null;
  pcvId: number | null;
  submissionNo: number | null;
  projectName: string | null;
  gsNo: string | null;
  isSne: boolean;
  districtId: number | null;
  districtName: string | null;
  divisionName: string | null;
  latitude: string | null;
  longitude: string | null;
  locationSource: string | null;
  rating: number;
  band: number;
  result: string | null;
  colorHex: string | null;
  submittedReports: number;
  visitCount: number;
  projectType?: string | null;
}

export type OutcomeKind = "evaluation" | "impact";

export interface OutcomeSource {
  districtList?: DistrictList[] | null;
  evaluatedProjectsMap?: EvaluatedProjectMapItem[] | null;
}

export interface OutcomeLegendProps {
  title: string;
  hint: string;
  shape: LegendShape;
}

export interface EvaluationOutcomeMapProps {
  evaluation?: OutcomeSource;
  impact?: OutcomeSource;
}

export interface EvaluationMainDashboard {
  totalSubmittedPCIvs: number;
  snEs: number;
  nonSNEs: number;
  pCivInProgress: number;
  assignedToEvaluator: number;
  readyForEvaluation?: number | null;
  refferBackPcIV: number;
  evaluatedProjects?: number | null;
  evaluatedReports?: number | null;
  evaluatedProjectsMap?: EvaluatedProjectMapItem[] | null;
  noOfVisitsMultipleSitesOrUmbrella: number;
  noOfVisitsMultipleSitesOrUmbrellaTotalSNEs: number;
  noOfVisitsMultipleSitesOrUmbrellaTotalNonSNEs: number;
  noOfVisitsSingle: number;
  noOfVisitsSingleTotalSNEs: number;
  noOfVisitsSingleTotalNonSNEs: number;
  successful: number;
  partiallySuccessful: number;
  marginallySuccessful?: number;
  notSuccessful: number;
  reportsInProgress?: number | null;
  utilization80OrAbove: number;
  projectsList: [
    {
      id: number;
      gSno: string;
      projectName: string;
      districtName: string;
      latitude: string;
      longitude: string;
    },
  ];
  districtList: DistrictList[];
}

export interface ProjectsList {
  id: number;
  pcIvmainId: number;
  name: string;
  gsNo: string;
  sectorId: number;
  sectorName: string;
  visitStartDate: string;
  visitEndDate: string;
  cost: number;
  userName: string;
  designation: string;
  visitId: number;
  approvalDate: string;
  sponsoringAgencyName: string | null;
  executingAgencyName: string | null;
  city: string;
  division_Id: number;
  divisionName: string;
  districtId: number;
  districtName: string;
  isSNE: true;
  isPCIVSubmitted: true;
  pcivSubmittedDate: string;
  status: string;
  workflowStatusName?: string | null;
  result?: string | null;
  visitCount: number;
  maxMRIValue: number;
  avgMRIValue: number;
  hasVisited: true;
  reportCompletion: number;
  completedDate: string;
  utilization: number;
  expUpToJune: number;
  utilPercent: number;
  submittedDate: string;
  deadline: string;
  reportStatus: number;
  statusDate: string;
}

export interface ProjectsTableProps {
  projectsData: ProjectsList[];
  setProjectsData: Dispatch<SetStateAction<ProjectsList[] | undefined>>;
  label: string;
  keys: (keyof ProjectsList)[];
  role: string;
  allowLink?: boolean;
}
