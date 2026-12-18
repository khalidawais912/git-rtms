"use client";
import { formatCost } from "@/features/live-streaming/utils";
import { backendFileUrl } from "@/utils";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FactProps, VideoCardProps } from "../types";
import { ordinal } from "../utils";
import styles from "./ProjectLiveView.module.css";

export const videoSrc = (path: string) => (path.startsWith("/video/") ? path : backendFileUrl(path));

const longDate = (value?: string) => {
  if (!value) return "–";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
};

const Fact = ({ label, value }: FactProps) => (
  <div>
    <dt>{label}</dt>
    <dd>{value}</dd>
  </div>
);

const VideoCard = ({ project, video, sample }: VideoCardProps) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal?.();
  }, [open]);

  const close = () => {
    dialog.current?.close?.();
    setOpen(false);
  };

  const body = (
    <>
      <video key={video.path} src={videoSrc(video.path)} autoPlay loop muted playsInline aria-label={sample ? "Sample drone video" : "Drone video of the site"} />
      <div className={styles.overlay}>
        <dl>
          <Fact label="GS NO" value={project.gsNo || "–"} />
          <Fact label="Sponsoring Ministry/ Agency" value={project.sponsor || "–"} />
          <Fact label="PC-I Cost" value={project.pcICost === undefined ? "–" : `${formatCost(project.pcICost)}M`} />
          <Fact label="Planned Start Date" value={longDate(project.plannedStart)} />
          <Fact label="Planned End Date" value={longDate(project.plannedEnd)} />
        </dl>
        <dl>
          <Fact label="Reporting Officer" value={project.officer || "–"} />
          <Fact label="Monitoring Reports" value={project.reportNumber ? `${ordinal(project.reportNumber)} Monitoring Report` : "–"} />
          <Fact label="Visit Date" value={longDate(project.visitDate)} />
          <Fact label="Report Date" value={longDate(project.reportDate)} />
          <Fact label="Location" value={project.location || "–"} />
        </dl>
      </div>
      {sample && <span className={styles.sampleTag}>Sample video · no drone video uploaded</span>}
    </>
  );

  return (
    <>
      <section
        className={`${styles.video} ${styles.growVideo}`}
        aria-label="Project video"
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpen(true)}
      >
        {body}
      </section>
      <dialog
        ref={dialog}
        className={styles.popup}
        data-motion="zoom"
        aria-label="Project video"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => e.target === dialog.current && close()}
      >
        <button type="button" className={styles.popupClose} onClick={close} aria-label="Close">
          <X size={18} />
        </button>
        {open && <section className={`${styles.video} ${styles.videoBig}`}>{body}</section>}
      </dialog>
    </>
  );
};

export default VideoCard;
