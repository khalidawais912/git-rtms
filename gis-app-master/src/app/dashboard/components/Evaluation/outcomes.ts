import { LegendTone } from "@/components/LegendItem/types";
import { IconName } from "@/features/monitoring-dashboard/components/Icon";
import { EvaluationMainDashboard } from "./types";

export enum EvaluationOutcome {
  Successful = "successful",
  PartiallySuccessful = "partial",
  MarginallySuccessful = "marginal",
  NotSuccessful = "notsuccessful",
}

export const OUTCOMES: EvaluationOutcome[] = [
  EvaluationOutcome.Successful,
  EvaluationOutcome.PartiallySuccessful,
  EvaluationOutcome.MarginallySuccessful,
  EvaluationOutcome.NotSuccessful,
];

export const OUTCOME_LABEL: Record<EvaluationOutcome, string> = {
  [EvaluationOutcome.Successful]: "Successful",
  [EvaluationOutcome.PartiallySuccessful]: "Partially Successful",
  [EvaluationOutcome.MarginallySuccessful]: "Marginally Successful",
  [EvaluationOutcome.NotSuccessful]: "Not Successful",
};

export const OUTCOME_TONE: Record<EvaluationOutcome, LegendTone> = {
  [EvaluationOutcome.Successful]: LegendTone.Good,
  [EvaluationOutcome.PartiallySuccessful]: LegendTone.Average,
  [EvaluationOutcome.MarginallySuccessful]: LegendTone.Marginal,
  [EvaluationOutcome.NotSuccessful]: LegendTone.Critical,
};

export const OUTCOME_COLOR: Record<EvaluationOutcome, string> = {
  [EvaluationOutcome.Successful]: "#1a8150",
  [EvaluationOutcome.PartiallySuccessful]: "#c47f0a",
  [EvaluationOutcome.MarginallySuccessful]: "#d9690d",
  [EvaluationOutcome.NotSuccessful]: "#bf3530",
};

export type OutcomeCountKey = keyof Pick<
  EvaluationMainDashboard,
  "successful" | "partiallySuccessful" | "marginallySuccessful" | "notSuccessful"
>;

export interface OutcomeCard {
  outcome: EvaluationOutcome;
  key: OutcomeCountKey;
  label: string;
  icon: IconName;
  color: string;
}

const card = (outcome: EvaluationOutcome, key: OutcomeCountKey, icon: IconName, color: string): OutcomeCard => ({
  outcome,
  key,
  label: OUTCOME_LABEL[outcome],
  icon,
  color,
});

export const OUTCOME_CARDS: OutcomeCard[] = [
  card(EvaluationOutcome.Successful, "successful", "check", "var(--good)"),
  card(EvaluationOutcome.PartiallySuccessful, "partiallySuccessful", "gauge", "var(--average)"),
  card(EvaluationOutcome.MarginallySuccessful, "marginallySuccessful", "alert", "var(--marginal)"),
  card(EvaluationOutcome.NotSuccessful, "notSuccessful", "ban", "var(--critical)"),
];
