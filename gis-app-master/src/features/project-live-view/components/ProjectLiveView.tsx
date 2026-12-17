"use client";
import Loader from "@/components/Loader/Loader";
import { LiveTheme } from "@/features/live-streaming/enums";
import { useFullscreen, useLiveTheme } from "@/features/live-streaming/hooks";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { useProjectView } from "../hooks";
import { ProjectLiveViewProps } from "../types";
import ExecutiveSummary from "./ExecutiveSummary";
import FinancialProgress from "./FinancialProgress";
import MonitoringReport from "./MonitoringReport";
import MriStatus from "./MriStatus";
import PhysicalFinancial from "./PhysicalFinancial";
import ProgressChart from "./ProgressChart";
import ProjectHeader from "./ProjectHeader";
import styles from "./ProjectLiveView.module.css";
import LocationPanel from "./LocationPanel";
import ReportsPanel from "./ReportsPanel";
import VideoPanel from "./VideoPanel";
import WorkInProgress from "./WorkInProgress";

const ProjectLiveView = ({ id, visitId }: ProjectLiveViewProps) => {
  const pageRef = useRef<HTMLDivElement>(null);
  const { project, error } = useProjectView(id, visitId);
  const { theme, toggle } = useLiveTheme();
  const fullscreen = useFullscreen(pageRef);

  return (
    <div ref={pageRef} className={styles.page} data-theme={theme}>
      {error ? (
        <div className={styles.failed}>
          <p>This project could not be loaded. Please try again.</p>
          <Link href="/projects-live-view" className={styles.back}>
            <ArrowLeft size={18} aria-hidden="true" /> Back to Live Streaming
          </Link>
        </div>
      ) : !project ? (
        <Loader />
      ) : (
        <>
          <ProjectHeader
            project={project}
            dark={theme === LiveTheme.Dark}
            onTheme={toggle}
            fullscreen={fullscreen.active}
            onFullscreen={fullscreen.toggle}
          />
          <div className={styles.layout}>
            <div className={styles.column}>
              <ExecutiveSummary project={project} />
              <ProgressChart project={project} />
              <WorkInProgress project={project} />
            </div>
            <div className={styles.column}>
              <VideoPanel project={project} />
              <MonitoringReport project={project} />
            </div>
            <div className={styles.column}>
              <MriStatus project={project} />
              <PhysicalFinancial project={project} />
            </div>
            <div className={styles.column}>
              <FinancialProgress project={project} />
              <ReportsPanel project={project} />
              <LocationPanel project={project} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ProjectLiveView;
