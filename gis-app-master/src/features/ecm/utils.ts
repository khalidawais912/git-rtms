import { EcmListId } from "./enums";

export const isEcmListId = (value: unknown): value is EcmListId => Object.values(EcmListId).includes(value as EcmListId);
