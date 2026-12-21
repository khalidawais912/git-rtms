import { ECM_ROLE_BY_NAME } from "./constants";
import { EcmListId, EcmRole } from "./enums";

export const isEcmListId = (value: unknown): value is EcmListId => Object.values(EcmListId).includes(value as EcmListId);

export const ecmRole = (role?: string | null): EcmRole => ECM_ROLE_BY_NAME[role?.trim().toLowerCase() ?? ""] ?? EcmRole.Viewer;

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export const fileTooBig = (file: File | undefined, mb: number) => !!file && file.size > mb * 1024 * 1024;
