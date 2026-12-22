import { ECM_ROLE_BY_NAME } from "./constants";
import { EcmListId, EcmRole } from "./enums";

export const isEcmListId = (value: unknown): value is EcmListId => Object.values(EcmListId).includes(value as EcmListId);

export const ecmRole = (role?: string | null): EcmRole => ECM_ROLE_BY_NAME[role?.trim().toLowerCase() ?? ""] ?? EcmRole.Viewer;

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export const fileTooBig = (file: File | undefined, mb: number) => !!file && file.size > mb * 1024 * 1024;

export const formatBytes = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
