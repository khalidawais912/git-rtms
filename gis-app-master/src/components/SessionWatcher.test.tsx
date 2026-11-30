import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getSession, LOGOUT_MESSAGE, SESSION_CHANNEL } from "@/utils/session";
import SessionWatcher from "./SessionWatcher";

vi.mock("@/utils/session", async (actual) => ({
  ...(await actual<typeof import("@/utils/session")>()),
  getSession: vi.fn(),
}));

const token = vi.mocked(getSession);
const replace = vi.fn();

beforeEach(() => {
  replace.mockReset();
  vi.stubGlobal("location", { pathname: "/dashboard", replace });
});
afterEach(() => vi.unstubAllGlobals());

describe("SessionWatcher", () => {
  it("sends the tab to login when another tab logs out", async () => {
    token.mockReturnValue("t");
    render(<SessionWatcher />);
    const other = new BroadcastChannel(SESSION_CHANNEL);
    other.postMessage(LOGOUT_MESSAGE);
    other.close();
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
  });

  it("sends a logged-in tab to login when it is focused and the token is gone", () => {
    token.mockReturnValue("t");
    render(<SessionWatcher />);
    token.mockReturnValue(undefined);
    window.dispatchEvent(new Event("focus"));
    expect(replace).toHaveBeenCalledWith("/login");
  });

  it("leaves a tab alone while the token is there, and pages opened without a login", () => {
    token.mockReturnValue("t");
    const { unmount } = render(<SessionWatcher />);
    window.dispatchEvent(new Event("focus"));
    unmount();
    token.mockReturnValue(undefined);
    render(<SessionWatcher />);
    window.dispatchEvent(new Event("focus"));
    expect(replace).not.toHaveBeenCalled();
  });
});
