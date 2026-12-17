import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PROJECT_FIXTURE } from "../fixture.test-data";
import ProjectLiveView from "./ProjectLiveView";

const { fetchProjectDashboard } = vi.hoisted(() => ({ fetchProjectDashboard: vi.fn() }));
vi.mock("../services", () => ({ fetchProjectDashboard }));

const panel = (name: string) => screen.getByRole("region", { name });

describe("ProjectLiveView", () => {
  beforeEach(() => {
    localStorage.clear();
    fetchProjectDashboard.mockResolvedValue(PROJECT_FIXTURE);
  });

  it("shows the header, the MRI and every section from the API", async () => {
    render(<ProjectLiveView id={7} visitId={20} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Revamping of Biodiversity Park, Murree" })).toBeTruthy();
    expect(fetchProjectDashboard).toHaveBeenCalledWith(7, 20);
    expect(screen.getByRole("link", { name: /Back to Live Streaming/ }).getAttribute("href")).toBe("/projects-live-view");

    const mri = panel("MRI Status");
    expect(within(mri).getByText("92")).toBeTruthy();
    expect(within(mri).getByText("On Schedule")).toBeTruthy();
    expect(within(mri).getByText(/^SPI=/)).toBeTruthy();

    const report = panel("Monitoring report");
    expect(within(report).getByText("2nd Monitoring Report")).toBeTruthy();
    expect(within(report).getByText("Muhammad Kashif")).toBeTruthy();
    expect(within(report).getByText("28 Nov 2026")).toBeTruthy();

    const summary = panel("Executive Summary");
    expect(within(summary).getByText("Water accumulation at site")).toBeTruthy();
    expect(within(summary).getByText("None")).toBeTruthy();
    expect(within(summary).getByText(/Rs 1,011.70 M over/)).toBeTruthy();

    expect(within(panel("Physical & Financial Progress")).getByText("Planned Physical Progress")).toBeTruthy();
    expect(within(panel("Financial Progress")).getByText("Capital Cost 73.8%")).toBeTruthy();
    expect(within(panel("Financial Progress")).getByText("Allocation of Total Cost of PC-I")).toBeTruthy();
    expect(within(panel("Reports")).getAllByRole("link")).toHaveLength(2);
    expect(within(panel("Work in Progress")).getAllByRole("img")).toHaveLength(3);
  });

  it("opens a panel in a larger view and closes it again", async () => {
    render(<ProjectLiveView id={7} visitId={20} />);
    const summary = await screen.findByRole("region", { name: "Executive Summary" });
    expect(summary.dataset.expanded).toBe("false");
    fireEvent.click(within(summary).getByRole("button", { name: "Expand Executive Summary" }));
    expect(summary.dataset.expanded).toBe("true");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(summary.dataset.expanded).toBe("false");
  });

  it("switches between drone and live, and between the visit videos", async () => {
    render(<ProjectLiveView id={7} visitId={20} />);
    const videos = await screen.findByRole("region", { name: "Drone Videos & Live Stream" });
    expect(within(videos).getByText("Drone video · 24 Nov 2026")).toBeTruthy();
    fireEvent.click(within(videos).getByRole("button", { name: /01 Jun 2025/ }));
    expect(within(videos).getByText("Drone video · 01 Jun 2025")).toBeTruthy();
    fireEvent.click(within(videos).getByRole("button", { name: "Live" }));
    expect(within(videos).getByText(/No live stream/)).toBeTruthy();
  });

  it("says so when the project cannot be loaded", async () => {
    fetchProjectDashboard.mockRejectedValue(new Error("down"));
    render(<ProjectLiveView id={7} visitId={20} />);
    expect(await screen.findByText(/could not be loaded/)).toBeTruthy();
  });
});
