import ToneIcon from "@/features/live-streaming/components/ToneIcon";
import { LIVE_TONE_TITLE } from "@/features/live-streaming/constants";
import { ArrowLeft, MapPin, Maximize2, Minimize2, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { ProjectHeaderProps } from "../types";
import styles from "./ProjectLiveView.module.css";

const ProjectHeader = ({ project, dark, onTheme, fullscreen, onFullscreen }: ProjectHeaderProps) => (
  <header className={styles.header} data-tone={project.tone}>
    <Link href="/projects-live-view" className={styles.back}>
      <ArrowLeft size={16} aria-hidden="true" /> Back to Live Streaming
    </Link>
    <div className={styles.identity}>
      <div className={styles.identityTop}>
        <span className={styles.gs}>
          <b>GS NO.</b>
          <span>{project.gsNo || "–"}</span>
        </span>
        {project.tone && (
          <span className={styles.toneChip}>
            <ToneIcon tone={project.tone} size={15} />
            {LIVE_TONE_TITLE[project.tone]}
          </span>
        )}
        <h1 title={project.name}>{project.name}</h1>
      </div>
      {project.location && (
        <p className={styles.place}>
          <MapPin size={14} aria-hidden="true" />
          {project.location}
        </p>
      )}
    </div>
    <div className={styles.actions}>
      <button type="button" className={styles.iconBtn} onClick={onTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
        {dark ? <Sun size={17} /> : <Moon size={17} />}
      </button>
      <button type="button" className={styles.iconBtn} onClick={onFullscreen} aria-label={fullscreen ? "Exit full screen" : "Full screen"}>
        {fullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
      </button>
    </div>
  </header>
);

export default ProjectHeader;
