"use client";
import ReviewTile from "@/components/ReviewTile/ReviewTile";
import { ReviewTone } from "@/components/ReviewTile/enums";
import { Users } from "lucide-react";
import { useEffect, useState } from "react";
import { ECM_PATHS } from "../constants";
import { EcmKind } from "../enums";
import { getEcmMeetings } from "../services";

const EcmTile = () => {
  const [count, setCount] = useState<number>();

  useEffect(() => {
    let live = true;
    getEcmMeetings(EcmKind.Ecm).then((rows) => live && setCount(rows.length));
    return () => {
      live = false;
    };
  }, []);

  return <ReviewTile href={ECM_PATHS.hub} icon={<Users />} tone={ReviewTone.Indigo} label="ECM" value={count} />;
};

export default EcmTile;
