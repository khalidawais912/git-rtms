import { PcivButtonsResponse, PcivInboxReport, PcivReportTrail } from "@/features/pciv";

export type ActionTone = "rose" | "good" | "plain";

export interface ProformaHistoryViewProps {
  row: PcivInboxReport;
  view?: PcivButtonsResponse;
  history?: PcivReportTrail[];
  userId: number;
  userName: (id: number) => string | undefined;
  onPdf: (path: string) => void;
}

export interface HistoryStepProps {
  step: PcivReportTrail;
  index: number;
  userName: (id: number) => string | undefined;
  onPdf: (path: string) => void;
}
