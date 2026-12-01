export interface AgencyItem {
  agencyId: number;
  agencyName: string;
}

export interface AgencyNode {
  id: number;
  agencyName: string;
  parentAgencyId: number | null;
  level: 1 | 2;
  childCount: number;
  canAddChild: boolean;
  children?: AgencyNode[];
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface PcivAgencyIds {
  sponsoringAgencyIds?: number[];
  executingAgencyIds?: number[];
}
