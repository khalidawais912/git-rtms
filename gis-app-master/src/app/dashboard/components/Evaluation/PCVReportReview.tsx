import { isPendingWithUser, PcivInboxReport } from "@/features/pciv";
import { getPcvInbox } from "@/features/pcv";
import ReviewTile from "@/components/ReviewTile/ReviewTile";
import { ReviewTone } from "@/components/ReviewTile/enums";
import useUserInfo from "@/hooks/useUserInfo";
import { FileSearch } from "lucide-react";
import { useEffect, useState } from "react";

const PCVReportReview = () => {
  const [data, setData] = useState<PcivInboxReport[]>();
  const { userId } = useUserInfo();

  useEffect(() => {
    if (!userId) return;
    let live = true;
    getPcvInbox(userId)
      .then((inbox) => live && setData(inbox.reports))
      .catch((err) => console.error("PC-V inbox error:", err));
    return () => {
      live = false;
    };
  }, [userId]);

  if (!userId) return null;

  return (
    <ReviewTile
      href="/proformas?type=pc5"
      icon={<FileSearch />}
      tone={ReviewTone.Teal}
      label="PC-V Review"
      value={data?.length ?? 0}
      badge={data?.filter((d) => isPendingWithUser(d, userId)).length ?? 0}
    />
  );
};

export default PCVReportReview;
