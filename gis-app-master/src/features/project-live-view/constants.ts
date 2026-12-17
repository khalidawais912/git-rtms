import { LegendTone } from "@/components/LegendItem/types";
import { GaugeZone } from "./types";

export const PHOTO_LIMIT = 6;

export const TREND_LINES = [
  { key: "planned", label: "Planned physical", tone: "var(--planned)", dashed: true },
  { key: "achieved", label: "Achieved physical", tone: "var(--achieved)", dashed: false },
  { key: "financial", label: "Financial", tone: "var(--financial)", dashed: false },
] as const;

export const GAUGE_ZONES: GaugeZone[] = [
  { tone: LegendTone.Critical, from: 0, to: 25 },
  { tone: LegendTone.Marginal, from: 25, to: 50 },
  { tone: LegendTone.Average, from: 50, to: 75 },
  { tone: LegendTone.Good, from: 75, to: 100 },
];
