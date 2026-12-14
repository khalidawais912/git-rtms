import { ReactNode } from "react";

export enum LegendTone {
  Good = "good",
  Average = "average",
  Marginal = "marginal",
  Critical = "critical",
}

export enum LegendShape {
  Circle = "circle",
  Diamond = "diamond",
}

export interface LegendItemProps {
  tone: LegendTone;
  label: ReactNode;
  shape?: LegendShape;
}
