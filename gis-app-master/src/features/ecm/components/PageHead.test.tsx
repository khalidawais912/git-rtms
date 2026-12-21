import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EcmRole } from "../enums";
import PageHead from "./PageHead";

const mocks = vi.hoisted(() => ({ role: "dd" }));
vi.mock("../hooks", () => ({ useEcmRole: () => mocks.role }));

const head = () =>
  render(
    <PageHead
      icon={null}
      title="ECMs"
      subtitle="s"
      back={{ href: "/dashboard", label: "Back to Dashboard" }}
      crumbs={[{ href: "/dashboard", label: "Evaluation" }, { label: "ECMs" }]}
    />,
  );

describe("PageHead", () => {
  it("links back to the dashboard for a DD", () => {
    mocks.role = EcmRole.Dd;
    head();
    expect(screen.getByRole("link", { name: /Back to Dashboard/ })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Evaluation" })).toBeTruthy();
  });

  it("hides the dashboard links from an AD", () => {
    mocks.role = EcmRole.Ad;
    head();
    expect(screen.queryByRole("link", { name: /Back to Dashboard/ })).toBeNull();
    expect(screen.queryByRole("link", { name: "Evaluation" })).toBeNull();
    expect(screen.getByText("Evaluation")).toBeTruthy();
  });
});
