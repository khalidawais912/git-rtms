import Cookies from "js-cookie";

/** Every cookie the login session uses. Add a new one here so logout clears it too. */
export const SESSION_KEYS = [
  "token",
  "userName",
  "userId",
  "email",
  "departmentId",
  "deptUserFirstName",
  "deptUserLastName",
  "role",
  "rights",
] as const;

export type SessionKey = (typeof SESSION_KEYS)[number];

export const getSession = (key: SessionKey) => Cookies.get(key);

/** The logged-in user's right names (stored as a JSON array). */
export const getRights = (): string[] =>
  JSON.parse(Cookies.get("rights") || "[]");

/** Saves the given values as cookies; undefined values are skipped. */
export const saveSession = (
  values: Partial<Record<SessionKey, string>>,
  expires: Date,
) => {
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined) Cookies.set(key, value, { expires });
  });
};

export const clearSession = () =>
  SESSION_KEYS.forEach((key) => Cookies.remove(key));

/** Channel on which a tab tells the other tabs of this site that the user logged out */
export const SESSION_CHANNEL = "rtmes-session";
export const LOGOUT_MESSAGE = "logout";

/** Clears the session, tells every other open tab to go to the login page too, then goes there. */
export const logout = () => {
  clearSession();
  try {
    const channel = new BroadcastChannel(SESSION_CHANNEL);
    channel.postMessage(LOGOUT_MESSAGE);
    channel.close();
  } catch {
    // Old browser without BroadcastChannel: the other tabs notice when they are next focused
  }
  window.location.href = "/login";
};
