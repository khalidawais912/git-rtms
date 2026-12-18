"use client";
import { ArrowLeft, Wifi } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { STRIP_SIZE } from "../constants";
import { VideoSource } from "../enums";
import { DroneStripProps, VideoThumbProps } from "../types";
import styles from "./ProjectLiveView.module.css";
import { videoSrc } from "./VideoCard";

const stripDate = (value?: string) => {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? value
    : `${String(d.getDate()).padStart(2, "0")}-${d.toLocaleDateString("en-US", { month: "short" }).toLowerCase()}-${d.getFullYear()}`;
};

const VideoThumb = ({ video, onSelect }: VideoThumbProps) => (
  <button type="button" onClick={onSelect} aria-label={`Play the drone video${video.date ? ` of ${stripDate(video.date)}` : ""}`}>
    <video src={videoSrc(video.path)} preload="metadata" muted playsInline />
    <span>
      <em>
        <Wifi size={14} aria-hidden="true" />
        Drone
      </em>
      {stripDate(video.date)}
    </span>
  </button>
);

const DroneStrip = ({ project, videos, index, onSelect }: DroneStripProps) => {
  const [source, setSource] = useState(VideoSource.Live);
  const shown = videos.map((v, i) => ({ v, i })).filter(({ i }) => i !== index).slice(0, STRIP_SIZE);

  return (
    <section className={`${styles.card} ${styles.grow}`} aria-labelledby="project-name">
      <div className={styles.nameRow}>
        <Link href="/projects-live-view" className={styles.back} title="Back to Live Streaming">
          <ArrowLeft size={16} /> Back
        </Link>
        <h1 id="project-name">{project.name}</h1>
      </div>
      <div className={styles.cardHead}>
        <h2>Drone Videos &amp; Live Stream</h2>
        <div className={styles.switch} data-on={source} role="radiogroup" aria-label="Video source">
          <button type="button" role="radio" aria-checked={source === VideoSource.Live} onClick={() => setSource(VideoSource.Live)}>
            <i aria-hidden="true" />
            Live
          </button>
          <button type="button" role="radio" aria-checked={source === VideoSource.Drone} onClick={() => setSource(VideoSource.Drone)}>
            Drone
          </button>
        </div>
      </div>
      {shown.length === 0 ? (
        <p className={styles.empty}>No other drone video for this project.</p>
      ) : (
        <div className={styles.strip}>
          {shown.map(({ v, i }) => (
            <VideoThumb key={v.path} video={v} onSelect={() => onSelect(i)} />
          ))}
        </div>
      )}
    </section>
  );
};

export default DroneStrip;
