import { describe, expect, it } from "vitest";
import { PcivApiError } from "@/features/pciv";
import { EvaluationDashboardType, isSecretaryRole, listRows, PcivSecretaryListItem, withDashboardType } from "./pc4Lists";
import { PROJECT_VIEWS, SECRETARY_TOTAL_FILTER, secretaryRow } from "./projectRows";

const item: PcivSecretaryListItem = {
  pcivId: 228,
  evaluationProjectId: 212,
  projectName: " School upgrade ",
  gsNo: "2023-24/1234, 2024-25/5678",
  status: 2,
  statusName: "Submitted",
  isSne: false,
  sectorId: 3,
  sectorName: "Special Education",
  cost: 140,
  city: "Faisalabad",
  divisionId: 3,
  divisionName: "Faisalabad",
  districtId: 12,
  districtName: "Lahore",
  latitude: "31.5",
  longitude: "74.3",
  submissionDate: "2026-11-20T00:00:00",
  sponsoringAgencyName: "School Education",
  executingAgencyName: "C&W",
  hasEvaluation: true,
  isAssignedToEvaluator: false,
  visitCount: 0,
  maxEri: null,
};

describe("PC-IV lists (DR-37)", () => {
  it("knows the Administrative Secretary role whatever its case", () => {
    expect(isSecretaryRole("Administrative Secretary")).toBe(true);
    expect(isSecretaryRole(" administrative secretary ")).toBe(true);
    expect(isSecretaryRole("Director")).toBe(false);
    expect(isSecretaryRole(undefined)).toBe(false);
  });

  it("returns the rows, and turns a refused body into an error with its message", () => {
    expect(listRows({ responseCode: 200, data: [item] })).toEqual([item]);
    expect(listRows({ responseCode: 200, data: null })).toEqual([]);
    expect(() => listRows({ responseCode: 403, responseMessage: "Your account is inactive.", data: null })).toThrow(
      new PcivApiError(403, "Your account is inactive."),
    );
  });

  it("asks the one evaluation API for impact data with dashboardType=impact", () => {
    const url = "/api/MainEvaluationDashboard/GetProjectsListByStatus?filter=all";
    expect(withDashboardType(url)).toBe(url);
    expect(withDashboardType(url, EvaluationDashboardType.Impact)).toBe(`${url}&dashboardType=impact`);
    expect(withDashboardType("/api/MainEvaluationDashboard/dashboard", EvaluationDashboardType.Impact)).toBe(
      "/api/MainEvaluationDashboard/dashboard?dashboardType=impact",
    );
  });

  it("maps a secretary row so its PC-IV opens by pcivId", () => {
    expect(secretaryRow(item)).toMatchObject({
      id: 228,
      name: "School upgrade",
      gs: "2023-24/1234, 2024-25/5678",
      sector: "Special Education",
      cost: 140,
      city: "Faisalabad",
      division: "Faisalabad",
      district: "Lahore",
      sponsor: "School Education",
      exec: "C&W",
      sne: false,
      status: "Submitted",
      pc4PdfId: 228,
    });
  });

  it("sends each secretary card the filter of its own count", () => {
    expect(SECRETARY_TOTAL_FILTER).toBe("submitted");
    expect(PROJECT_VIEWS.submittedToDgme.secretaryFilter).toBe("withdgme");
    expect(PROJECT_VIEWS.takeUp.secretaryFilter).toBe("assigned");
  });

  it("sends each evaluation card the filter of its own count (DR-36)", () => {
    expect(PROJECT_VIEWS.submittedByDept.pc4Filter).toBe("submitted");
    expect(PROJECT_VIEWS.inProgress.pc4Filter).toBe("inprogress");
    expect(PROJECT_VIEWS.assigned).toMatchObject({ title: "Ready for Evaluation", pc4Filter: "readyforevaluation" });
    expect(PROJECT_VIEWS.referBack.pc4Filter).toBe("referredback");
  });
});
