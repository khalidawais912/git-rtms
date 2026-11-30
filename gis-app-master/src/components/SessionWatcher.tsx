"use client";
import { useEffect } from "react";
import { getSession, LOGOUT_MESSAGE, SESSION_CHANNEL } from "@/utils/session";

/** Pages that work without a login: never sent anywhere */
const PUBLIC_PATHS = ["/login", "/not-authorized"];
/** How often an open tab checks that the login is still there */
const CHECK_EVERY_MS = 15_000;

const toLogin = () => {
  if (!PUBLIC_PATHS.some((p) => window.location.pathname.startsWith(p))) {
    window.location.replace("/login");
  }
};


const SessionWatcher = () => {
  useEffect(() => {
    const loggedIn = !!getSession("token");
    // No token cookie any more: logged out in another tab, or the login expired
    const checkSession = () => {
      if (loggedIn && !getSession("token")) toLogin();
    };

    let channel: BroadcastChannel | undefined;
    try {
      channel = new BroadcastChannel(SESSION_CHANNEL);
      channel.onmessage = (e) => {
        if (e.data === LOGOUT_MESSAGE) toLogin();
      };
    } catch {
      // No BroadcastChannel: the checks below still catch it
    }

    const onVisible = () => {
      if (document.visibilityState === "visible") checkSession();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", checkSession);
    const timer = window.setInterval(checkSession, CHECK_EVERY_MS);

    return () => {
      channel?.close();
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", checkSession);
      window.clearInterval(timer);
    };
  }, []);

  return null;
};

export default SessionWatcher;
