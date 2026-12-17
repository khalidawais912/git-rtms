import { LegendTone } from "@/components/LegendItem/types";
import { CircleCheck, CircleX, Clock, TriangleAlert } from "lucide-react";
import { ToneIconProps } from "../types";

const ToneIcon = ({ tone, size = 18 }: ToneIconProps) => {
  switch (tone) {
    case LegendTone.Good:
      return <CircleCheck size={size} aria-hidden="true" />;
    case LegendTone.Average:
      return <Clock size={size} aria-hidden="true" />;
    case LegendTone.Marginal:
      return <TriangleAlert size={size} aria-hidden="true" />;
    default:
      return <CircleX size={size} aria-hidden="true" />;
  }
};

export default ToneIcon;
