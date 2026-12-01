"use client";
import useUserInfo from "@/hooks/useUserInfo";
import type { SubmittedReport } from "@/app/report-history/types";
import { useEffect, useState } from "react";
import { fetchPcivSubmittedReports, fetchSubmittedReports } from "../services";

export interface ReviewCount {
  total: number;
  pending: number;
}

const count = (reports: SubmittedReport[] | undefined, userId: number): ReviewCount => ({
  total: reports?.filter((r) => r.submittedTo === userId || r.submittedFrom === userId).length ?? 0,
  pending: reports?.filter((r) => r.submittedTo === userId && r.isFocalPerson === true).length ?? 0,
});

export const useReviewCounts = ({ withPciv }: { withPciv: boolean }) => {
  const { userId } = useUserInfo();
  const [reports, setReports] = useState<SubmittedReport[]>();
  const [pcivReports, setPcivReports] = useState<SubmittedReport[]>();

  useEffect(() => {
    if (!userId) return;
    fetchSubmittedReports(userId)
      .then(setReports)
      .catch((err) => console.error("Report review error:", err));
  }, [userId]);

  useEffect(() => {
    if (!userId || !withPciv) return;
    fetchPcivSubmittedReports(userId)
      .then(setPcivReports)
      .catch((err) => console.error("PC-IV review error:", err));
  }, [userId, withPciv]);

  return {
    userId,
    reportReview: userId ? count(reports, userId) : undefined,
    pcivReview: userId ? count(pcivReports, userId) : undefined,
  };
};
