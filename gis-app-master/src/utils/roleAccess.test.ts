import { describe, expect, it, vi } from "vitest";
import { ECM_ROLES, METHODOLOGY_ROLES, hasRole } from "./roleAccess";

vi.mock("next/headers", () => ({ cookies: () => ({ get: () => undefined }) }));

describe("roleAccess", () => {
  it("lets the committee roles open Methodology and ECM", () => {
    expect(hasRole("Deputy Director", METHODOLOGY_ROLES)).toBe(true);
    expect(hasRole(" Department Head ", METHODOLOGY_ROLES)).toBe(true);
    expect(hasRole("Users", METHODOLOGY_ROLES)).toBe(false);
    expect(hasRole("Users", ECM_ROLES)).toBe(true);
  });

  it("keeps other roles out", () => {
    expect(hasRole("Administrative Secretary", ECM_ROLES)).toBe(false);
    expect(hasRole(undefined, ECM_ROLES)).toBe(false);
  });
});
