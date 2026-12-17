import { EvaluationOutcome, OUTCOME_COLOR, OUTCOME_LABEL } from "../outcomes";
import { DistrictList, EvaluatedProjectMapItem, OutcomeKind } from "../types";
import type { MapPin } from "./EvaluationLeafletCanvas";

export const districtOutcome = (d: DistrictList): EvaluationOutcome | undefined => {
  if (d.notSuccessful > 0) return EvaluationOutcome.NotSuccessful;
  if ((d.marginallySuccessful ?? 0) > 0) return EvaluationOutcome.MarginallySuccessful;
  if (d.partiallySuccessful > 0) return EvaluationOutcome.PartiallySuccessful;
  if (d.successful > 0) return EvaluationOutcome.Successful;
  return undefined;
};

export const resultOutcome = (result?: string | null): EvaluationOutcome | undefined => {
  const r = (result ?? "").toLowerCase();
  if (r.includes("not")) return EvaluationOutcome.NotSuccessful;
  if (r.includes("marginal")) return EvaluationOutcome.MarginallySuccessful;
  if (r.includes("partial")) return EvaluationOutcome.PartiallySuccessful;
  if (r.includes("success")) return EvaluationOutcome.Successful;
  return undefined;
};

export const projectPins = (items: EvaluatedProjectMapItem[], kind: OutcomeKind = "evaluation"): MapPin[] =>
  items.flatMap((p) => {
    const lat = parseFloat(p.latitude ?? "");
    const lng = parseFloat(p.longitude ?? "");
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return [];
    const outcome = resultOutcome(p.result);
    const impact = kind === "impact";
    const type = (p.projectType ?? "").trim();
    return [
      {
        key: `${impact ? "ip" : "p"}${p.evaluationProjectId}`,
        lat,
        lng,
        color: outcome ? OUTCOME_COLOR[outcome] : p.colorHex || undefined,
        shape: impact ? "diamond" : "pin",
        kicker: p.districtName ? `${p.districtName} District` : p.divisionName ? `${p.divisionName} Division` : "Project",
        name: p.projectName || p.gsNo || `Project ${p.evaluationProjectId}`,
        status: outcome ? { label: OUTCOME_LABEL[outcome], outcome } : undefined,
        report: impact
          ? { title: "Impact Evaluation", hint: "Against submitted PC-V" }
          : { title: "Evaluation Report", hint: "Against submitted PC-IV" },
        facts: [
          { label: "Evaluator visits", value: p.visitCount ?? 0 },
          type
            ? { label: "Project type", value: type }
            : { label: "Rating", value: Number.isFinite(p.rating) ? Math.round(p.rating * 10) / 10 : "–" },
        ],
      },
    ];
  });

export const outcomePins = (districts: DistrictList[], kind: OutcomeKind = "evaluation"): MapPin[] =>
  districts.flatMap((d) => {
    const outcome = districtOutcome(d);
    const lat = parseFloat(d.latitude);
    const lng = parseFloat(d.longitude);
    if (!outcome || !Number.isFinite(lat) || !Number.isFinite(lng)) return [];
    const division = d.divisionName ? `${d.divisionName} Division` : "District";
    return [
      {
        key: `${kind === "impact" ? "i" : "d"}${d.id}`,
        lat,
        lng,
        color: OUTCOME_COLOR[outcome],
        shape: kind === "impact" ? "diamond" : "pin",
        kicker: kind === "impact" ? `Impact evaluation · ${division}` : division,
        name: d.districtName,
        status: { label: OUTCOME_LABEL[outcome], outcome },
        facts: [
          { label: OUTCOME_LABEL[EvaluationOutcome.Successful], value: d.successful },
          { label: OUTCOME_LABEL[EvaluationOutcome.PartiallySuccessful], value: d.partiallySuccessful },
          { label: OUTCOME_LABEL[EvaluationOutcome.MarginallySuccessful], value: d.marginallySuccessful ?? 0 },
          { label: OUTCOME_LABEL[EvaluationOutcome.NotSuccessful], value: d.notSuccessful },
        ],
      },
    ];
  });
