import { describe, expect, it } from "vitest";
import { canSeeNewLiveStreaming } from "./featureFlag";

const flag = (enabled: boolean, roles: string[] = [], users: string[] = []) => ({ enabled, roles, users });

describe("canSeeNewLiveStreaming", () => {
  it("shows the old page to everyone when the flag is off", () => {
    expect(canSeeNewLiveStreaming(flag(false), "super admin", "awais")).toBe(false);
    expect(canSeeNewLiveStreaming(flag(false, ["super admin"]), "Super Admin")).toBe(false);
  });

  it("shows the new page to everyone when the flag is on with no lists", () => {
    expect(canSeeNewLiveStreaming(flag(true), "Department Head", "dgme")).toBe(true);
    expect(canSeeNewLiveStreaming(flag(true))).toBe(true);
  });

  it("shows the new page only to the listed roles or users, ignoring case and spaces", () => {
    const f = flag(true, ["super admin"], ["director_general"]);
    expect(canSeeNewLiveStreaming(f, " Super Admin ", "someone")).toBe(true);
    expect(canSeeNewLiveStreaming(f, "Department Head", "Director_General")).toBe(true);
    expect(canSeeNewLiveStreaming(f, "Department Head", "dgme")).toBe(false);
    expect(canSeeNewLiveStreaming(f, undefined, undefined)).toBe(false);
  });
});
