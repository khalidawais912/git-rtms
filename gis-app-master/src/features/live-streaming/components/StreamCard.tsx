"use client";
import { ArrowRight, Eye, MapPin, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { LIVE_TONE_TITLE } from "../constants";
import { useAutoplayInView } from "../hooks";
import { StreamCardProps } from "../types";
import { formatCost, formatDay, formatDuration, initials } from "../utils";
import styles from "./LiveStreaming.module.css";
import ToneIcon from "./ToneIcon";

const StreamCard = ({ report }: StreamCardProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState("");
  const [playing, setPlaying] = useState(false);
  useAutoplayInView(videoRef);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play()?.catch(() => undefined);
    else video.pause();
  };

  return (
    <article className={styles.card} data-tone={report.tone}>
      <div className={styles.media}>
        <video
          ref={videoRef}
          className={styles.video}
          src={report.video}
          preload="metadata"
          autoPlay
          muted
          loop
          playsInline
          onLoadedMetadata={(e) => setDuration(formatDuration(e.currentTarget.duration))}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <span className={styles.toneBadge}>
          <ToneIcon tone={report.tone} size={17} />
          {LIVE_TONE_TITLE[report.tone]}
        </span>
        <span className={styles.visits}>
          <Eye size={16} aria-hidden="true" /> Visits: {report.visits}
        </span>
        <button
          type="button"
          className={styles.play}
          onClick={togglePlay}
          aria-label={`${playing ? "Pause" : "Play"} video of ${report.projectName}`}
        >
          <span className={styles.playIcon}>{playing ? <Pause size={14} /> : <Play size={14} />}</span>
          {duration && <span>{duration}</span>}
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.meta}>
          <span className={styles.gs}>
            <b>GS NO.</b>
            <span>{report.gsNo || "–"}</span>
          </span>
          <span className={styles.department} title={report.department}>
            {report.department}
          </span>
        </div>

        <h3 className={styles.title} title={report.projectName}>
          {report.projectName}
        </h3>
        {report.location && (
          <p className={styles.location}>
            <MapPin size={17} aria-hidden="true" />
            <span>{report.location}</span>
          </p>
        )}

        <dl className={styles.facts}>
          <div>
            <dt>PC-I Cost</dt>
            <dd>
              {formatCost(report.cost)} {report.cost !== undefined && <small>Rs M</small>}
            </dd>
          </div>
          <div>
            <dt>Planned Start</dt>
            <dd>{formatDay(report.plannedStart)}</dd>
          </div>
          <div>
            <dt>Planned End</dt>
            <dd>{formatDay(report.plannedEnd)}</dd>
          </div>
        </dl>

        <div className={styles.people}>
          <div className={styles.officer}>
            <span className={styles.avatar}>{initials(report.officer)}</span>
            <dl>
              <dt>Reporting Officer</dt>
              <dd>{report.officer || "–"}</dd>
            </dl>
          </div>
          <dl className={styles.dates}>
            <div>
              <dt>Report Issued</dt>
              <dd>{formatDay(report.reportIssued)}</dd>
            </div>
            <div>
              <dt>Visit Completed</dt>
              <dd>{formatDay(report.visitCompleted)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <Link
        href={`/projects-live-view/project-details-dashboard/${report.id}/${report.visitId}`}
        target="_blank"
        className={styles.details}
      >
        View project details <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </article>
  );
};

export default StreamCard;
