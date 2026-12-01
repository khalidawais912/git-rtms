import { AgencyItem, AgencyNode } from "./types";

export const joinAgencyNames = (agencies?: AgencyItem[] | null) =>
  (agencies ?? []).map((a) => a.agencyName).join(", ");

export const agencyIdsOf = (agencies?: AgencyItem[] | null) =>
  (agencies ?? []).map((a) => a.agencyId);

export const flattenAgencies = (tree: AgencyNode[]): AgencyNode[] =>
  tree.flatMap((node) => [node, ...flattenAgencies(node.children ?? [])]);
