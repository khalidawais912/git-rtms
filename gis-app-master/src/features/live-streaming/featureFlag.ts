import { LiveStreamingFlag } from "./types";

const list = (value?: string) =>
  (value ?? "")
    .split(",")
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);

export const LIVE_STREAMING_FLAG: LiveStreamingFlag = {
  enabled: process.env.NEXT_PUBLIC_FEATURE_LIVE_STREAMING === "true",
  roles: list(process.env.NEXT_PUBLIC_FEATURE_LIVE_STREAMING_ROLES),
  users: list(process.env.NEXT_PUBLIC_FEATURE_LIVE_STREAMING_USERS),
};

export const canSeeNewLiveStreaming = (flag: LiveStreamingFlag, role?: string, userName?: string) => {
  if (!flag.enabled) return false;
  if (flag.roles.length === 0 && flag.users.length === 0) return true;
  const r = role?.trim().toLowerCase() ?? "";
  const u = userName?.trim().toLowerCase() ?? "";
  return (!!r && flag.roles.includes(r)) || (!!u && flag.users.includes(u));
};
