import { describe, expect, it } from "vitest";
import { DistrictList } from "../types";
import { districtFinding } from "./DistrictTooltip";

const district = (counts: Partial<DistrictList>): DistrictList => ({
  id: 1,
  districtName: "Lahore",
  divisionName: "Lahore",
  latitude: "0",
  longitude: "0",
  approved: 0,
  unApproved: 0,
  dropped: 0,
  good: 0,
  average: 0,
  crtical: 0,
  ...counts,
});

describe("districtFinding", () => {
  it("takes the worst band in the district: Critical, then Marginal, then Average", () => {
    expect(districtFinding(district({ good: 3, average: 2, marginal: 1, crtical: 1 }))).toBe("critical");
    expect(districtFinding(district({ good: 3, average: 2, marginal: 1 }))).toBe("marginal");
    expect(districtFinding(district({ good: 3, average: 2 }))).toBe("average");
    expect(districtFinding(district({ good: 3 }))).toBe("good");
  });

  it("works with an older response that has no marginal count", () => {
    expect(districtFinding(district({ average: 1 }))).toBe("average");
  });
});
