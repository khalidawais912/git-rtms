import { LegendTone } from "@/components/LegendItem/types";
import { describe, expect, it } from "vitest";
import { PROJECT_FIXTURE } from "./fixture.test-data";
import { buildProjectView, num, ordinal, parseCoordinates, ratio, toIsoDay, toneFromScore } from "./utils";

describe("helpers", () => {
  it("reads numbers with commas, report dates and ordinals", () => {
    expect(num("1,829.523")).toBe(1829.523);
    expect(num("")).toBeUndefined();
    expect(num("abc")).toBeUndefined();
    expect(toIsoDay("19-12-2024")).toBe("2024-12-19");
    expect(toIsoDay("2026-11-24T00:00:00")).toBe("2026-11-24T00:00:00");
    expect(toIsoDay("null")).toBeUndefined();
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 105].map(ordinal)).toEqual(["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "105th"]);
    expect([92, 76, 75, 51, 50, 26, 25].map(toneFromScore)).toEqual(["good", "good", "average", "average", "marginal", "marginal", "critical"]);
    expect(ratio(50, 200)).toBe(25);
    expect(ratio(50, 0)).toBeUndefined();
  });
});

describe("buildProjectView", () => {
  const p = buildProjectView(PROJECT_FIXTURE, 20);

  it("reads the project, the visit and the MRI", () => {
    expect(p).toMatchObject({
      name: "Revamping of Biodiversity Park, Murree",
      gsNo: "2974",
      location: "Murree",
      sponsor: "Environment Protection & Climate Change Department",
      tone: LegendTone.Good,
      score: 92,
      plannedStart: "2024-12-19",
      plannedEnd: "2026-06-30",
      officer: "Muhammad Kashif",
      reportNumber: 2,
      visitDate: "2026-11-24T00:00:00",
      reportDate: "2026-11-28",
      spi: 1.03,
      cpi: 1.17,
      plannedPhysical: 76.5,
      achievedPhysical: 70.5,
      financialProgress: 40.4,
      pcICost: 388.3,
      allocation: 195.7,
      releases: 181.48,
      utilization: 156.81,
      capitalCost: 286.43,
      revenueCost: 101.87,
    });
  });

  it("works out the executive summary", () => {
    expect(p.criticalObservations).toEqual(["Water accumulation at site"]);
    expect(p.timeOverrun).toBeCloseTo(-1.4);
    expect(p.costOverrun).toBeCloseTo(1011.7);
  });

  it("draws the trend from the planned start up to this visit only", () => {
    expect(p.trend).toEqual([
      { date: "2024-12-19", planned: 0, achieved: 0, financial: 0 },
      { date: "2025-06-01T00:00:00", planned: 40, achieved: 35, financial: 20 },
      { date: "2026-11-24T00:00:00", planned: 76.5, achieved: 70.5, financial: 40.4 },
    ]);
  });

  it("collects this visit's media first and the newest report first", () => {
    expect(p.videos.map((v) => v.path)).toEqual(["/upload/P7/V20/drone.mp4", "/upload/P7/V10/old.mp4"]);
    expect(p.videos[0].date).toBe("2026-11-24T00:00:00");
    expect(p.photos.map((x) => [x.path, x.caption])).toEqual([
      ["/upload/P7/V20/pic.jpg", "Report picture"],
      ["/upload/P7/V20/water.jpg", "Water accumulation at site"],
      ["/upload/P7/V10/old.jpg", "miscellaneous"],
    ]);
    expect(p.reports).toEqual([
      { path: "/upload/P7/MR_20_V1.0.pdf", name: "MR_20_V1.0.pdf" },
      { path: "/upload/P7/MR_10_V1.0.pdf", name: "MR_10_V1.0.pdf" },
    ]);
  });

  it("copes with an almost empty response", () => {
    const empty = buildProjectView({ id: 1, name: "", groups: [] } as never, 5);
    expect(empty).toMatchObject({ name: "Untitled project", gsNo: "", tone: undefined, score: undefined, trend: [], videos: [], photos: [], reports: [] });
    expect(empty.reportNumber).toBeUndefined();
  });
});

describe("parseCoordinates", () => {
  it("reads a latitude and longitude pair", () => {
    expect(parseCoordinates("31.5656822, 74.3141829")).toEqual([31.5656822, 74.3141829]);
    expect(parseCoordinates("lat: 33.65 long: 73.08")).toEqual([33.65, 73.08]);
  });

  it("ignores missing or impossible values", () => {
    expect(parseCoordinates(null)).toBeUndefined();
    expect(parseCoordinates("0,0")).toBeUndefined();
    expect(parseCoordinates("120, 74")).toBeUndefined();
    expect(parseCoordinates("Lahore")).toBeUndefined();
  });
});
