import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PROJECT_FIXTURE } from "../fixture.test-data";
import ProjectLiveView from "./ProjectLiveView";

const { fetchProjectDashboard } = vi.hoisted(() => ({ fetchProjectDashboard: vi.fn() }));
vi.mock("../services", () => ({ fetchProjectDashboard }));
vi.mock("react-apexcharts", () => ({ default: () => <div data-testid="chart" /> }));

const card = (name: string) => screen.getAllByRole("region", { name })[0];

describe("ProjectLiveView", () => {
  beforeEach(() => {
    fetchProjectDashboard.mockResolvedValue(PROJECT_FIXTURE);
  });

  it("lays out every card of the live page from the API", async () => {
    render(<ProjectLiveView id={7} visitId={20} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Revamping of Biodiversity Park, Murree" })).toBeTruthy();
    expect(fetchProjectDashboard).toHaveBeenCalledWith(7, 20);
    expect(screen.getByRole("link", { name: /Back/ }).getAttribute("href")).toBe("/projects-live-view");

    const video = screen.getAllByRole("button", { name: "Project video" })[0];
    expect(within(video).getByText("GS NO")).toBeTruthy();
    expect(within(video).getByText("Muhammad Kashif")).toBeTruthy();
    expect(within(video).getByText("2nd Monitoring Report")).toBeTruthy();

    const summary = card("Executive Summary");
    expect(within(summary).getByText("No of Critical Observations")).toBeTruthy();
    expect(within(summary).getByText(/Water accumulation at site/)).toBeTruthy();
    expect(within(summary).getByText(/R.E Appointment Date - Actual Start Date/)).toBeTruthy();

    const mri = card("MRI Status and Earned Value Analysis");
    expect(within(mri).getByText("92")).toBeTruthy();
    expect(within(mri).getByText(/^SPI=/)).toBeTruthy();

    expect(within(card("Physical and Financial Progress")).getByText("Planned Physical Progress")).toBeTruthy();
    expect(within(card("Reports")).getAllByRole("link")).toHaveLength(2);
    expect(within(card("Work in Progress")).getAllByRole("img").length).toBeGreaterThan(0);
    expect(within(card("Financial Progress")).getByText(/Detail Analysis/)).toBeTruthy();
    expect(within(card("PC-I Analysis")).getByText("Capital Cost")).toBeTruthy();
  });

  it("opens a card big in a popup from its title", async () => {
    render(<ProjectLiveView id={7} visitId={20} />);
    await screen.findByRole("heading", { level: 1 });
    fireEvent.click(within(card("Reports")).getByRole("button", { name: "Reports" }));
    expect(screen.getAllByRole("region", { name: "Reports", hidden: true }).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Here you can explore Project Report files.", { exact: true }).length).toBe(2);
  });

  it("says so when the project cannot be loaded", async () => {
    fetchProjectDashboard.mockRejectedValue(new Error("down"));
    render(<ProjectLiveView id={7} visitId={20} />);
    expect(await screen.findByText(/could not be loaded/)).toBeTruthy();
  });
});
