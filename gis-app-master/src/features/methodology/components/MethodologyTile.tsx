"use client";
import ReviewTile from "@/components/ReviewTile/ReviewTile";
import { ReviewTone } from "@/components/ReviewTile/enums";
import { ClipboardList } from "lucide-react";
import { useEffect, useState } from "react";
import { MethodologyTab } from "../enums";
import { getMethodologySummary } from "../services";

const MethodologyTile = () => {
  const [counts, setCounts] = useState<Partial<Record<MethodologyTab, number>>>();

  useEffect(() => {
    let live = true;
    getMethodologySummary()
      .then((c) => live && setCounts(c))
      .catch(() => live && setCounts({}));
    return () => {
      live = false;
    };
  }, []);

  const total =
    counts?.[MethodologyTab.All] ??
    Object.entries(counts ?? {})
      .filter(([k]) => k !== MethodologyTab.All)
      .reduce((sum, [, n]) => sum + (n ?? 0), 0);

  return (
    <ReviewTile
      href="/methodology"
      icon={<ClipboardList />}
      tone={ReviewTone.Green}
      label="Methodology"
      value={counts ? total : undefined}
      badge={counts?.[MethodologyTab.SubmittedByAd] ?? 0}
    />
  );
};

export default MethodologyTile;
