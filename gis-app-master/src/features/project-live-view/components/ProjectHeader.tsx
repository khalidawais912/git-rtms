import ToneIcon from "@/features/live-streaming/components/ToneIcon";
import { LIVE_TONE_TITLE } from "@/features/live-streaming/constants";
import { ArrowLeft, MapPin, Maximize2, Minimize2, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { ProjectHeaderProps } from "../types";
import styles from "./ProjectLiveView.module.css";

const ProjectHeader = ({ project, dark, onTheme, fullscreen, onFullscreen }: ProjectHeaderProps) => (
  <header className={styles.header} data-tone={project.tone}>
    <Link href="/projects-live-view" className={styles.back}>
      <ArrowLeft size={18} aria-hidden="true" /> Back to Live Streaming
    </Link>
    <div className={styles.identity}>
      <div className={styles.chips}>
        <span className={styles.gs}>
          <b>GS NO.</b>
          <span>{project.gsNo || "–"}</span>
        </span>
        {project.tone && (
          <span className={styles.toneChip}>
            <ToneIcon tone={project.tone} size={18} />
            {LIVE_TONE_TITLE[project.tone]}
          </span>
        )}
      </div>
      <h1>{project.name}</h1>
      {project.location && (
        <p className={styles.place}>
          <MapPin size={18} aria-hidden="true" />
          {project.location}
        </p>
      )}
    </div>
    <div className={styles.actions}>
      <button type="button" className={styles.iconBtn} onClick={onTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
        {dark ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <button type="button" className={styles.iconBtn} onClick={onFullscreen} aria-label={fullscreen ? "Exit full screen" : "Full screen"}>
        {fullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
      </button>
    </div>
  </header>
);

export default ProjectHeader;
