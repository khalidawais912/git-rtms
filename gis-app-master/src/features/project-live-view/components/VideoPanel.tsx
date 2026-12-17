"use client";
import { LIVE_SAMPLE_VIDEOS } from "@/features/live-streaming/constants";
import { formatDay, formatDuration } from "@/features/live-streaming/utils";
import { backendFileUrl } from "@/utils";
import { Drone, Video } from "lucide-react";
import { useState } from "react";
import { VideoSource } from "../enums";
import { MediaItem, ProjectViewProps, VideoThumbProps } from "../types";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const srcOf = (video: MediaItem) => (video.path.startsWith("/video/") ? video.path : backendFileUrl(video.path));

const VideoThumb = ({ video, active, onSelect }: VideoThumbProps) => {
  const [duration, setDuration] = useState("");
  return (
    <button type="button" className={styles.thumb} aria-pressed={active} onClick={onSelect}>
      <video
        src={srcOf(video)}
        preload="metadata"
        muted
        playsInline
        onLoadedMetadata={(e) => setDuration(formatDuration(e.currentTarget.duration))}
      />
      {active && <span className={styles.playing}>Playing</span>}
      <span className={styles.thumbDate}>{video.date ? formatDay(video.date) : video.caption}</span>
      {duration && <span className={styles.thumbTime}>{duration}</span>}
    </button>
  );
};

const VideoPanel = ({ project }: ProjectViewProps) => {
  const [source, setSource] = useState(VideoSource.Drone);
  const sample = project.videos.length === 0;
  const videos = sample ? [{ path: LIVE_SAMPLE_VIDEOS[0], caption: "Sample video", date: undefined }] : project.videos;
  const [index, setIndex] = useState(0);
  const current = videos[Math.min(index, videos.length - 1)];

  const tabs = (
    <div className={styles.tabs} role="group" aria-label="Video source">
      <button type="button" aria-pressed={source === VideoSource.Drone} onClick={() => setSource(VideoSource.Drone)}>
        <Drone size={15} aria-hidden="true" /> Drone
      </button>
      <button type="button" aria-pressed={source === VideoSource.Live} onClick={() => setSource(VideoSource.Live)}>
        <Video size={15} aria-hidden="true" /> Live
      </button>
    </div>
  );

  return (
    <Panel icon={<Drone size={18} />} title="Drone Videos & Live Stream" aside={tabs}>
      {source === VideoSource.Live ? (
        <div className={styles.liveEmpty}>
          <Video size={36} aria-hidden="true" />
          <p>No live stream is running for this project right now.</p>
        </div>
      ) : (
        <>
          <div className={styles.player}>
            <video key={current.path} src={srcOf(current)} controls autoPlay muted loop playsInline preload="metadata" />
            <span className={styles.playerTag}>
              <Drone size={14} aria-hidden="true" />
              {sample ? "Sample video · no drone video uploaded" : `Drone video${current.date ? ` · ${formatDay(current.date)}` : ""}`}
            </span>
          </div>
          {videos.length > 1 && (
            <div className={styles.thumbs}>
              {videos.map((v, i) => (
                <VideoThumb key={v.path} video={v} active={i === index} onSelect={() => setIndex(i)} />
              ))}
            </div>
          )}
        </>
      )}
    </Panel>
  );
};

export default VideoPanel;
