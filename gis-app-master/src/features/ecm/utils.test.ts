import { describe, expect, it } from "vitest";
import { EcmRole } from "./enums";
import { ecmRole } from "./utils";

describe("ecmRole", () => {
  it.each([
    ["Deputy Director", EcmRole.Dd],
    ["Super Admin", EcmRole.Dd],
    ["Users", EcmRole.Ad],
    ["Director", EcmRole.Viewer],
    ["Department Head", EcmRole.Viewer],
    [undefined, EcmRole.Viewer],
  ])("maps %s", (role, expected) => {
    expect(ecmRole(role)).toBe(expected);
  });
});
