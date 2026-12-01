import Cookies from "js-cookie";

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

export const getRights = (): string[] =>
  JSON.parse(Cookies.get("rights") || "[]");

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

export const SESSION_CHANNEL = "rtmes-session";
export const LOGOUT_MESSAGE = "logout";

export const logout = () => {
  clearSession();
  try {
    const channel = new BroadcastChannel(SESSION_CHANNEL);
    channel.postMessage(LOGOUT_MESSAGE);
    channel.close();
  } catch {
  }
  window.location.href = "/login";
};
