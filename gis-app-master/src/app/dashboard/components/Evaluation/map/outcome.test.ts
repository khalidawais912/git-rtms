import { describe, expect, it } from "vitest";
import { DistrictList, EvaluatedProjectMapItem } from "../types";
import { EvaluationOutcome, OUTCOME_COLOR } from "../outcomes";
import { districtOutcome, outcomePins, projectPins, resultOutcome } from "./outcome";

const district = (over: Partial<DistrictList>) =>
  ({
    id: 1,
    districtName: "Lahore",
    divisionName: "Lahore",
    latitude: "31.5",
    longitude: "74.3",
    successful: 0,
    partiallySuccessful: 0,
    notSuccessful: 0,
    ...over,
  }) as DistrictList;

describe("evaluation map pins", () => {
  it("takes the district's worst result", () => {
    expect(districtOutcome(district({ successful: 3, partiallySuccessful: 2, notSuccessful: 1 }))).toBe(EvaluationOutcome.NotSuccessful);
    expect(districtOutcome(district({ successful: 3, partiallySuccessful: 2, marginallySuccessful: 1 }))).toBe(EvaluationOutcome.MarginallySuccessful);
    expect(districtOutcome(district({ successful: 3, partiallySuccessful: 2 }))).toBe(EvaluationOutcome.PartiallySuccessful);
    expect(districtOutcome(district({ successful: 3 }))).toBe(EvaluationOutcome.Successful);
    expect(districtOutcome(district({}))).toBeUndefined();
  });

  it("leaves out districts with no result or no location", () => {
    const pins = outcomePins([
      district({ id: 1, successful: 1 }),
      district({ id: 2 }),
      district({ id: 3, notSuccessful: 1, latitude: "" }),
    ]);
    expect(pins.map((p) => [p.key, p.color])).toEqual([["d1", OUTCOME_COLOR[EvaluationOutcome.Successful]]]);
  });

  it("reads the outcome from the project's result text", () => {
    expect(resultOutcome("Successful")).toBe(EvaluationOutcome.Successful);
    expect(resultOutcome("Partially Successful")).toBe(EvaluationOutcome.PartiallySuccessful);
    expect(resultOutcome("Marginally Successful")).toBe(EvaluationOutcome.MarginallySuccessful);
    expect(resultOutcome("Not Successful")).toBe(EvaluationOutcome.NotSuccessful);
    expect(resultOutcome(null)).toBeUndefined();
  });

  it("puts one pin on each evaluated project that has a location", () => {
    const project = (over: Partial<EvaluatedProjectMapItem>) =>
      ({ evaluationProjectId: 1, projectName: "Road", latitude: "31.5", longitude: "74.3", districtName: "Lahore", rating: 61.25, result: "Partially Successful", visitCount: 2, submittedReports: 1, ...over }) as EvaluatedProjectMapItem;
    const pins = projectPins([project({}), project({ evaluationProjectId: 2, latitude: null })]);
    expect(pins).toHaveLength(1);
    expect(pins[0]).toMatchObject({ key: "p1", name: "Road", color: OUTCOME_COLOR[EvaluationOutcome.PartiallySuccessful], shape: "pin" });
    expect(pins[0].facts).toEqual([
      { label: "Evaluator visits", value: 2 },
      { label: "Rating", value: 61.3 },
    ]);
    expect(pins[0]).toMatchObject({
      kicker: "Lahore District",
      status: { label: "Partially Successful", outcome: EvaluationOutcome.PartiallySuccessful },
      report: { title: "Evaluation Report", hint: "Against submitted PC-IV" },
    });
    expect(projectPins([project({ projectType: "Single" })])[0].facts[1]).toEqual({ label: "Project type", value: "Single" });
    expect(projectPins([project({})], "impact")[0].report).toEqual({ title: "Impact Evaluation", hint: "Against submitted PC-V" });
    expect(projectPins([project({ result: "Not Successful" })], "impact")[0]).toMatchObject({ key: "ip1", shape: "diamond", color: OUTCOME_COLOR[EvaluationOutcome.NotSuccessful] });
  });

  it("marks impact evaluation districts with a diamond of their own", () => {
    const [pin] = outcomePins([district({ id: 4, marginallySuccessful: 2 })], "impact");
    expect(pin).toMatchObject({ key: "i4", shape: "diamond", color: OUTCOME_COLOR[EvaluationOutcome.MarginallySuccessful] });
    expect(pin.kicker).toBe("Impact evaluation · Lahore Division");
  });
});
