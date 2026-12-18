import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EcmListId } from "../enums";
import EcmListPage from "./EcmListPage";

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

describe("EcmListPage", () => {
  it("shows the empty Upcoming Pre ECM table with its status filters and switches to Upcoming ECM", async () => {
    render(<EcmListPage initialList={EcmListId.PreUpcoming} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Upcoming Pre ECM" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /In Progress\s*0/ }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("No Pre ECM is In Progress")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /^Upcoming ECM/ }));
    expect(await screen.findByRole("heading", { level: 1, name: "Upcoming ECM" })).toBeTruthy();
    expect(router.replace).toHaveBeenLastCalledWith("/ecms/list?list=upcoming", { scroll: false });
  });

  it("checks the required fields in Create and says the service is not there yet", async () => {
    render(<EcmListPage initialList={EcmListId.Upcoming} />);
    fireEvent.click(await screen.findByRole("button", { name: /Create ECM/ }));
    const dialog = screen.getByRole("dialog", { name: "Create ECM" });
    expect(within(dialog).getByText("A new ECM always starts In Progress.")).toBeTruthy();

    fireEvent.click(within(dialog).getByRole("button", { name: /Create ECM/ }));
    expect(within(dialog).getByText("Enter the ECM name.")).toBeTruthy();
    expect(within(dialog).getByText("Choose the ECM date.")).toBeTruthy();
    expect(within(dialog).getByText(/No project is waiting for an ECM/)).toBeTruthy();
  });
});
