import { SourceProject } from "./types";

const v = (value: string, visitId = 20, extra: Record<string, unknown> = {}) => ({ value, visitId, verificatioContentPath: "null", ...extra });
const a = (label: string, ...values: ReturnType<typeof v>[]) => ({ label, values });

export const PROJECT_FIXTURE = {
  id: 7,
  name: "Revamping of Biodiversity Park, Murree",
  sectorName: "Environment",
  accumulativePC1Cost: 999,
  reports: [{ reportPath: "/upload/P7/MR_10_V1.0.pdf" }, { reportPath: "/upload/P7/MR_20_V1.0.pdf" }],
  detailAnalysis: [
    { visitId: 10, visitDate: "2025-06-01T00:00:00", isIssued: true, officerName: "Old Officer", actualPlannedProject: "40", actualPhysicalProgress: "35", actualFinancialProgress: "20", overallEarnValue: "60", mriRemark: "Average", location: "Murree" },
    { visitId: 20, visitDate: "2026-11-24T00:00:00", issuedAt: "2026-11-28T10:00:00", isIssued: true, officerName: "Muhammad Kashif", actualPlannedProject: "76.5", actualPhysicalProgress: "70.5", actualFinancialProgress: "40.4", overallEarnValue: "92", mriRemark: "Good", location: "Murree" },
    { visitId: 30, visitDate: "2026-12-10T00:00:00", isIssued: false, actualPlannedProject: "80" },
  ],
  groups: [
    { name: "Main", attributes: [a("Visit Date", v("24-11-2026")), a("Report Date", v("28-11-2026")), a("Report Picture", v("", 20, { verificatioContentPath: "/upload/P7/V20/pic.jpg" }))] },
    {
      name: "Project Profile",
      attributes: [
        a("GS NO", v("2974")),
        a("Location", v("Murree")),
        a("Sponsoring Ministry/ Agency", v("Environment Protection & Climate Change Department")),
        a("PC-I Cost", v("388.30")),
        a("Planned Start Date", v("19-12-2024")),
        a("Planned End Date", v("30-06-2026")),
        a("Total Capital Cost", v("286.43")),
        a("Total Revenue Cost", v("101.87")),
        a("Gestation Period", v("18.40")),
      ],
    },
    {
      name: "Work BreakDown Structure (Miscellaneous)",
      attributes: [],
      group: [{ name: "Site", attributes: [a("miscellaneous", v("1", 10, { verificatioContentPath: "/upload/P7/V10/old.jpg" }))] }],
    },
    { name: "Progress Analysis", attributes: [a("Planned Physical Progress", v("76.5")), a("Actual Physical Progress", v("70.5")), a("Actual Financial Progress", v("40.4"))] },
    {
      name: "Earned Value Analysis",
      attributes: [
        a("Schedule Performance Index (SPI)", v("1.03")),
        a("Cost Performance Index (CPI)", v("1.17")),
        a("Estimate Cost at Completion", v("1,400.00")),
        a("Time Estimate at Completion (TEAC)", v("17.0")),
      ],
    },
    { name: "Financial Analysis", attributes: [a("Allocation", v("195.70")), a("Releases", v("181.48")), a("Utilization", v("156.81"))] },
    {
      name: "Observation & Recommendations",
      attributes: [
        a("Observation", v("Water accumulation at site", 20, { priority: 2, verificatioContentPath: "/upload/P7/V20/water.jpg" })),
        a("Observation", v("Minor cracks", 20, { priority: 1 })),
        a("Observation", v("")),
      ],
    },
    { name: "Monitoring Rating Index", attributes: [], group: [{ name: "Performance", attributes: [a("Overall Project Rating", v("92"))] }] },
    { name: "Videos (Drone, Mobile ,etc)", attributes: [a("Video", v("", 20, { verificatioContentPath: "/upload/P7/V20/drone.mp4" }), v("", 10, { verificatioContentPath: "/upload/P7/V10/old.mp4" }))] },
  ],
} as unknown as SourceProject;
