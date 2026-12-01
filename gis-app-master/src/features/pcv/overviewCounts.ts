export interface PcvOverviewCounts {
  total: number;
  inProcess: number;
  submitted: number;
  referredBack: number;
  approvedBySecretary: number;
  approvedByDg: number;
  completed: number;
  markedForImpactAssessment: number;
  markedToEvaluation?: number;
  cancelled: number;
}

type Counts = Partial<PcvOverviewCounts> | null | undefined;

const impactAssessment = (c: Counts) => c?.markedForImpactAssessment ?? c?.markedToEvaluation;

const sum = (...values: (number | undefined)[]) =>
  values.every((v) => v === undefined) ? undefined : values.reduce<number>((n, v) => n + (v ?? 0), 0);

export interface PcvTileCounts {
  total?: number;
  submittedToDgme?: number;
  takeUp?: number;
}

export const toPcvTileCounts = (counts?: Counts): PcvTileCounts => ({
  total: counts?.total,
  submittedToDgme: counts?.approvedBySecretary,
  takeUp: impactAssessment(counts),
});

export interface PcvEvaluationCounts {
  submittedByDept?: number;
  inProgress?: number;
  assigned?: number;
  referBack?: number;
}

export const toPcvEvaluationCounts = (counts?: Counts): PcvEvaluationCounts => ({
  submittedByDept: counts?.submitted,
  inProgress: sum(counts?.approvedBySecretary, counts?.approvedByDg),
  assigned: impactAssessment(counts),
  referBack: counts?.referredBack,
});
