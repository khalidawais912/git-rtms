"use client";
import ProjectsLiveView from "@/app/projects-live-view/components/ProjectsLiveView";
import { getSession } from "@/utils/session";
import { useEffect, useState } from "react";
import { canSeeNewLiveStreaming, LIVE_STREAMING_FLAG } from "../featureFlag";
import { LiveStreamingProps } from "../types";
import LiveStreaming from "./LiveStreaming";

const LiveStreamingGate = ({ query }: LiveStreamingProps) => {
  const [showNew, setShowNew] = useState<boolean>();

  useEffect(() => {
    setShowNew(canSeeNewLiveStreaming(LIVE_STREAMING_FLAG, getSession("role"), getSession("userName")));
  }, []);

  if (showNew === undefined) return null;
  return showNew ? <LiveStreaming query={query} /> : <ProjectsLiveView />;
};

export default LiveStreamingGate;
