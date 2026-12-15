import { LegendTone } from "@/components/LegendItem/types";
import { LiveSectionConfig } from "./types";

export const LIVE_PER_SECTION = 8;

export const LIVE_THEME_KEY = "rtmes.liveStreaming.theme";

export const LIVE_SAMPLE_VIDEOS = [
  "/video/sample-drone.mp4",
  "/video/sample-nawaz-cardiology.mp4",
  "/video/bgVideoNew.mp4",
];

export const LIVE_SECTIONS: LiveSectionConfig[] = [
  { tone: LegendTone.Good, title: "Good", range: "Above 75 – 100 points", status: "OnTrack" },
  { tone: LegendTone.Average, title: "Average", range: "Above 50 – 75 points", status: "OffTrack" },
  { tone: LegendTone.Marginal, title: "Marginal", range: "Above 25 – 50 points", status: "Marginal" },
  { tone: LegendTone.Critical, title: "Critical", range: "25 points or less", status: "Critical" },
];

export const LIVE_TONE_TITLE = Object.fromEntries(LIVE_SECTIONS.map((s) => [s.tone, s.title])) as Record<
  LegendTone,
  string
>;
