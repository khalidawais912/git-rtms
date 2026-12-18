"use client";
import Loader from "@/components/Loader/Loader";
import { LIVE_SAMPLE_VIDEOS } from "@/features/live-streaming/constants";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useProjectView } from "../hooks";
import { ProjectLiveViewProps } from "../types";
import DroneStrip from "./DroneStrip";
import ExecutiveSummary from "./ExecutiveSummary";
import FinancialProgress from "./FinancialProgress";
import LocationPanel from "./LocationPanel";
import MriStatus from "./MriStatus";
import PcIAnalysis from "./PcIAnalysis";
import PhysicalFinancial from "./PhysicalFinancial";
import ProjectAnalysis from "./ProjectAnalysis";
import styles from "./ProjectLiveView.module.css";
import ReportsPanel from "./ReportsPanel";
import VideoCard from "./VideoCard";
import WorkInProgress from "./WorkInProgress";

const useFillWindow = () => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.setProperty("--top", `${Math.ceil(el.getBoundingClientRect().top + window.scrollY)}px`);
      el.dataset.fill = String(window.innerWidth >= 1200 && window.innerHeight >= 600);
      el.dataset.short = String(window.innerHeight < 800);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  });
  return ref;
};

const ProjectLiveView = ({ id, visitId }: ProjectLiveViewProps) => {
  const pageRef = useFillWindow();
  const { project, error } = useProjectView(id, visitId);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (project) document.title = `RTMES · ${project.name}`;
  }, [project]);

  if (error) {
    return (
      <div className={styles.page}>
        <div className={styles.failed}>
          <p>This project could not be loaded. Please try again.</p>
          <Link href="/projects-live-view" className={styles.back}>
            <ArrowLeft size={16} /> Back to Live Streaming
          </Link>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className={styles.page}>
        <Loader />
      </div>
    );
  }

  const sample = project.videos.length === 0;
  const videos = sample ? [{ path: LIVE_SAMPLE_VIDEOS[0], caption: "Sample video" }] : project.videos;
  const video = videos[Math.min(index, videos.length - 1)];

  return (
    <div ref={pageRef} className={styles.page}>
      <div className={styles.grid}>
        <div className={styles.column}>
          <ExecutiveSummary project={project} />
          <ProjectAnalysis project={project} />
          <WorkInProgress project={project} />
        </div>
        <div className={styles.column}>
          <VideoCard project={project} video={video} sample={sample} />
          <DroneStrip project={project} videos={sample ? [] : videos} index={index} onSelect={setIndex} />
        </div>
        <div className={styles.column}>
          <FinancialProgress project={project} />
          <PhysicalFinancial project={project} />
          <MriStatus project={project} />
        </div>
        <div className={styles.column}>
          <ReportsPanel project={project} />
          <LocationPanel project={project} />
          <PcIAnalysis project={project} />
        </div>
      </div>
    </div>
  );
};

export default ProjectLiveView;
