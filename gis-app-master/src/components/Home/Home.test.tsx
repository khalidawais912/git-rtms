import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Home from "./Home";

const mocks = vi.hoisted(() => ({ push: vi.fn(), session: {} as Record<string, string>, rights: [] as string[] }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/utils/session", () => ({ getSession: (k: string) => mocks.session[k], getRights: () => mocks.rights }));

describe("Home", () => {
  beforeEach(() => {
    mocks.push.mockClear();
    mocks.rights = [];
  });

  it("sends an AD without web rights to the ECMs", async () => {
    mocks.session = { token: "t", role: "Users" };
    render(<Home />);
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/ecms"));
  });

  it("still sends other users without rights to Not Authorized", async () => {
    mocks.session = { token: "t", role: "Officials" };
    render(<Home />);
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/not-authorized"));
  });

  it("keeps the dashboard for users with rights", async () => {
    mocks.session = { token: "t", role: "Users" };
    mocks.rights = ["dashboard"];
    render(<Home />);
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/dashboard"));
  });
});
