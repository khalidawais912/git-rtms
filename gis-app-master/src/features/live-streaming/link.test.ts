import { describe, expect, it } from "vitest";
import { liveStreamingHref, readLiveQuery } from "./link";

const district = { filterIdentifier: "District", filterValues: "Lahore" };

describe("live streaming link", () => {
  it("carries the dashboard program and filters to the live page and back", () => {
    const href = liveStreamingHref("adp", [district]);
    expect(href.startsWith("/projects-live-view?program=adp&filters=")).toBe(true);
    const params = Object.fromEntries(new URL(href, "http://x").searchParams);
    expect(readLiveQuery(params)).toEqual({ program: "adp", filters: [district] });
  });

  it("leaves out empty filters", () => {
    expect(liveStreamingHref("cmInitiative", [])).toBe("/projects-live-view?program=cmInitiative");
  });

  it("falls back to CM Initiatives with no filters for missing or broken input", () => {
    expect(readLiveQuery()).toEqual({ program: "cmInitiative", filters: [] });
    expect(readLiveQuery({ program: "bogus", filters: "{not json" })).toEqual({ program: "cmInitiative", filters: [] });
    expect(readLiveQuery({ filters: JSON.stringify([district, { filterIdentifier: 1 }, "x"]) }).filters).toEqual([district]);
    expect(readLiveQuery({ program: ["adp", "cmInitiative"] }).program).toBe("adp");
  });
});
