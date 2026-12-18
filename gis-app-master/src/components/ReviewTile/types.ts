import { ReactNode } from "react";
import { ReviewTone } from "./enums";

export interface ReviewTileProps {
  href: string;
  icon: ReactNode;
  value?: number;
  label: string;
  tone: ReviewTone;
  badge?: number;
}
