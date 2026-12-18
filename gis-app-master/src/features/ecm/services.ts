import { ECM_API_MISSING } from "./constants";
import { EcmKind } from "./enums";
import { EcmMeeting, EcmMeetingInput, EcmProject, EcmSummaryRow } from "./types";

export class EcmApiUnavailable extends Error {
  constructor() {
    super(ECM_API_MISSING);
    this.name = "EcmApiUnavailable";
  }
}

export const getEcmMeetings = async (kind: EcmKind): Promise<EcmMeeting[]> => {
  void kind;
  return [];
};

export const getEcmWaitingProjects = async (kind: EcmKind): Promise<EcmProject[]> => {
  void kind;
  return [];
};

export const getEcmSummary = async (): Promise<EcmSummaryRow[]> => [];

export const saveEcmMeeting = async (kind: EcmKind, input: EcmMeetingInput, id?: number): Promise<EcmMeeting> => {
  void kind;
  void input;
  void id;
  throw new EcmApiUnavailable();
};
