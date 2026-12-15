import { LegendTone } from "@/components/LegendItem/types";
import { describe, expect, it } from "vitest";
import { LIVE_SAMPLE_VIDEOS } from "./constants";
import { formatCost, formatDay, formatDuration, initials, latestFirst, matchesSearch, toLiveReport } from "./utils";

const row = {
  id: 301,
  visitId: 1372,
  gSno: "2219",
  projectName: "Construction of Bypass Road, Pakpattan",
  sectorName: "Communication & Works Department",
  districtName: "Pakpattan",
  cost: 1840.25,
  userName: "Qumer Mumtaz",
  statusDate: "2026-12-03T10:00:00",
  completedDate: "2026-11-28T10:00:00",
  visitCount: 6,
};

describe("toLiveReport", () => {
  it("maps a dashboard row to a card", () => {
    const r = toLiveReport(row, LegendTone.Marginal, 0);
    expect(r).toMatchObject({
      id: 301,
      visitId: 1372,
      gsNo: "2219",
      department: "Communication & Works Department",
      location: "Pakpattan",
      cost: 1840.25,
      officer: "Qumer Mumtaz",
      reportIssued: "2026-12-03T10:00:00",
      visitCompleted: "2026-11-28T10:00:00",
      visits: 6,
      tone: LegendTone.Marginal,
      video: LIVE_SAMPLE_VIDEOS[0],
    });
    expect(r.plannedStart).toBeUndefined();
  });

  it("fills safe defaults when fields are missing", () => {
    const r = toLiveReport({}, LegendTone.Good, 4);
    expect(r).toMatchObject({ id: 0, gsNo: "", projectName: "Untitled project", visits: 0, cost: undefined });
    expect(r.video).toBe(LIVE_SAMPLE_VIDEOS[4 % LIVE_SAMPLE_VIDEOS.length]);
  });
});

describe("latestFirst and matchesSearch", () => {
  const a = toLiveReport({ ...row, statusDate: "2026-11-01" }, LegendTone.Good, 0);
  const b = toLiveReport({ ...row, gSno: "1803", statusDate: "2026-12-10" }, LegendTone.Good, 1);
  const c = toLiveReport({ ...row, gSno: "9", statusDate: undefined }, LegendTone.Good, 2);

  it("puts the newest report first and undated ones last", () => {
    expect(latestFirst([a, c, b]).map((r) => r.gsNo)).toEqual(["1803", "2219", "9"]);
  });

  it("searches name, GS No., department, location and officer", () => {
    expect(matchesSearch(a, "")).toBe(true);
    expect(matchesSearch(a, "bypass")).toBe(true);
    expect(matchesSearch(b, "1803")).toBe(true);
    expect(matchesSearch(a, "works dep")).toBe(true);
    expect(matchesSearch(a, "PAKPATTAN")).toBe(true);
    expect(matchesSearch(a, "qumer")).toBe(true);
    expect(matchesSearch(a, "lahore")).toBe(false);
  });
});

describe("formatting", () => {
  it("formats days, cost, duration and initials", () => {
    expect(formatDay("2026-12-03T10:00:00")).toBe("03 Dec 2026");
    expect(formatDay(undefined)).toBe("–");
    expect(formatDay("not a date")).toBe("not a date");
    expect(formatCost(1840.25)).toBe("1,840.25");
    expect(formatCost(undefined)).toBe("–");
    expect(formatDuration(204)).toBe("03:24");
    expect(formatDuration(NaN)).toBe("");
    expect(initials("M. Salman")).toBe("MS");
    expect(initials("Qumer Mumtaz")).toBe("QM");
    expect(initials("")).toBe("–");
  });
});
