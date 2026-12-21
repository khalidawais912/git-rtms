"use client";
import ReviewTile from "@/components/ReviewTile/ReviewTile";
import { ReviewTone } from "@/components/ReviewTile/enums";
import { Users } from "lucide-react";
import { useEffect, useState } from "react";
import { ECM_PATHS } from "../constants";
import { EcmKind } from "../enums";
import { useEcmRole } from "../hooks";
import { getEcmMeetings } from "../services";

const EcmTile = () => {
  const role = useEcmRole();
  const [count, setCount] = useState<number>();

  useEffect(() => {
    if (!role) return;
    let live = true;
    getEcmMeetings(EcmKind.Ecm, role)
      .then((list) => live && setCount(list.rows.length))
      .catch(() => live && setCount(undefined));
    return () => {
      live = false;
    };
  }, [role]);

  return <ReviewTile href={ECM_PATHS.hub} icon={<Users />} tone={ReviewTone.Indigo} label="ECM" value={count} />;
};

export default EcmTile;
