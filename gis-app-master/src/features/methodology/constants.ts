import { MethodologyAction, MethodologyTab } from "./enums";
import { MethodologyTabConfig } from "./types";

export const METHODOLOGY_TABS: MethodologyTabConfig[] = [
  { id: MethodologyTab.All, label: "All" },
  { id: MethodologyTab.SubmittedByAd, label: "Submitted by (AD)" },
  { id: MethodologyTab.SubmittedToDirector, label: "Submitted to (Director)" },
  { id: MethodologyTab.ApprovedByDg, label: "Approved by (DG)" },
  { id: MethodologyTab.ReferbackByDirector, label: "Referback by (Director)" },
  { id: MethodologyTab.ReferbackToAd, label: "Referback to (AD)" },
  { id: MethodologyTab.Issued, label: "Issued" },
];

export const DEFAULT_METHODOLOGY_TAB = MethodologyTab.SubmittedByAd;

export const HOLDER_LOOKUP_LIMIT = 25;

export const ACTION_PATH: Record<MethodologyAction, string> = {
  [MethodologyAction.Submit]: "submit",
  [MethodologyAction.Forward]: "forward",
  [MethodologyAction.ReferBack]: "refer-back",
  [MethodologyAction.Approve]: "approve",
  [MethodologyAction.Issue]: "issue",
};

export const ACTION_LABEL: Record<MethodologyAction, string> = {
  [MethodologyAction.Submit]: "Submit",
  [MethodologyAction.Forward]: "Approved",
  [MethodologyAction.ReferBack]: "Referback",
  [MethodologyAction.Approve]: "Approved",
  [MethodologyAction.Issue]: "Issue",
};

export const NEEDS_PERSON = new Set<MethodologyAction>([MethodologyAction.Submit, MethodologyAction.Forward]);

export const WEB_ACTIONS = new Set<MethodologyAction>([
  MethodologyAction.Forward,
  MethodologyAction.ReferBack,
  MethodologyAction.Approve,
]);
