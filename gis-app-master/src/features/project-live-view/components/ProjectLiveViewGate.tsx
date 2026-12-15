"use client";
import LegacyProjectDetails from "@/app/projects-live-view/project-details-dashboard/components/LegacyProjectDetails";
import { canSeeNewLiveStreaming, LIVE_STREAMING_FLAG } from "@/features/live-streaming/featureFlag";
import { getSession } from "@/utils/session";
import { useEffect, useState } from "react";
import { ProjectLiveViewProps } from "../types";
import ProjectLiveView from "./ProjectLiveView";

const ProjectLiveViewGate = ({ id, visitId }: ProjectLiveViewProps) => {
  const [showNew, setShowNew] = useState<boolean>();

  useEffect(() => {
    setShowNew(canSeeNewLiveStreaming(LIVE_STREAMING_FLAG, getSession("role"), getSession("userName")));
  }, []);

  if (showNew === undefined) return null;
  return showNew ? <ProjectLiveView id={id} visitId={visitId} /> : <LegacyProjectDetails id={id} visitId={visitId} />;
};

export default ProjectLiveViewGate;
