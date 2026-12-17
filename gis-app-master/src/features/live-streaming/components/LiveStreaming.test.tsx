import { LegendTone } from "@/components/LegendItem/types";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LiveReports } from "../types";
import { emptyReports, toLiveReport } from "../utils";
import LiveStreaming from "./LiveStreaming";

const { fetchLiveReports } = vi.hoisted(() => ({ fetchLiveReports: vi.fn() }));
vi.mock("../services", () => ({ fetchLiveReports }));

const make = (tone: LegendTone, n: number, name: string): LiveReports[LegendTone] =>
  Array.from({ length: n }, (_, i) =>
    toLiveReport(
      { id: i + 1, visitId: 10 + i, gSno: `${tone}-${i}`, projectName: `${name} ${i}`, districtName: "Lahore", userName: "Arif Ahsan", visitCount: i },
      tone,
      i,
    ),
  );

const data = (): LiveReports => ({
  ...emptyReports(),
  [LegendTone.Good]: make(LegendTone.Good, 10, "Agriculture Mall"),
  [LegendTone.Marginal]: [
    toLiveReport({ id: 99, visitId: 5, gSno: "2219", projectName: "Construction of Bypass Road", districtName: "Pakpattan", userName: "Qumer Mumtaz" }, LegendTone.Marginal, 0),
  ],
});

describe("LiveStreaming", () => {
  beforeEach(() => {
    localStorage.clear();
    fetchLiveReports.mockResolvedValue(data());
  });

  it("shows one row of 3 cards per status, with counts, and no list view", async () => {
    render(<LiveStreaming />);
    const good = await screen.findByRole("region", { name: "Good" });
    expect(within(good).getAllByRole("article")).toHaveLength(3);
    expect(within(good).getByText("3 of 10")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Average" }).textContent).toContain("No average reports found.");
    expect(screen.getByRole("button", { name: /Marginal\s*1/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Good\s*10/ })).toBeTruthy();
    expect(screen.getByText("Grid")).toBeTruthy();
    expect(fetchLiveReports).toHaveBeenCalledWith({ program: "cmInitiative", filters: [] });
    expect(screen.queryByText("List")).toBeNull();

    const more = () => within(good).getByRole("button", { name: "Show more Good reports" });
    fireEvent.click(more());
    expect(within(good).getAllByRole("article")).toHaveLength(6);
    fireEvent.click(more());
    fireEvent.click(more());
    expect(within(good).getAllByRole("article")).toHaveLength(10);
    expect(within(good).queryByRole("button", { name: "Show more Good reports" })).toBeNull();

    fireEvent.click(within(good).getByRole("button", { name: /Show less/ }));
    expect(within(good).getAllByRole("article")).toHaveLength(3);
    expect(within(screen.getByRole("region", { name: "Marginal" })).queryByRole("button", { name: /Show more|Show less/ })).toBeNull();
  });

  it("filters by status and by search text", async () => {
    render(<LiveStreaming />);
    await screen.findByRole("region", { name: "Good" });

    fireEvent.click(screen.getByRole("button", { name: /Marginal\s*1/ }));
    expect(screen.queryByRole("region", { name: "Good" })).toBeNull();
    expect(screen.getByRole("region", { name: "Marginal" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    fireEvent.change(screen.getByRole("searchbox", { name: "Search reports" }), { target: { value: "bypass" } });
    expect(screen.getByRole("button", { name: /Good\s*0/ })).toBeTruthy();
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("link", { name: /View project details/ }).getAttribute("href")).toBe(
      "/projects-live-view/project-details-dashboard/99/5",
    );
  });

  it("switches between dark and light mode and remembers it", async () => {
    const { container } = render(<LiveStreaming />);
    await screen.findByRole("region", { name: "Good" });
    const page = container.firstElementChild as HTMLElement;
    expect(page.dataset.theme).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));
    expect(page.dataset.theme).toBe("light");
    expect(localStorage.getItem("rtmes.liveStreaming.theme")).toBe("light");
  });

  it("loads with the program and filters it was opened with", async () => {
    const query = { program: "adp" as const, filters: [{ filterIdentifier: "District", filterValues: "Lahore" }] };
    render(<LiveStreaming query={query} />);
    await screen.findByRole("region", { name: "Good" });
    expect(fetchLiveReports).toHaveBeenCalledWith(query);
    expect(screen.getByText(/ADP Projects · 1 filter applied/)).toBeTruthy();
  });

  it("says so when the reports cannot be loaded", async () => {
    fetchLiveReports.mockRejectedValue(new Error("down"));
    render(<LiveStreaming />);
    expect(await screen.findByText(/could not be loaded/)).toBeTruthy();
  });
});
