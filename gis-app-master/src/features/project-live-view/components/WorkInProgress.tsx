"use client";
import { formatDay } from "@/features/live-streaming/utils";
import { backendFileUrl } from "@/utils";
import { Eye } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { PHOTO_LIMIT } from "../constants";
import { ProjectViewProps } from "../types";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const WorkInProgress = ({ project }: ProjectViewProps) => {
  const [all, setAll] = useState(false);
  const photos = all ? project.photos : project.photos.slice(0, PHOTO_LIMIT);

  return (
    <Panel icon={<Eye size={20} />} title="Work in Progress" subtitle="Site photos from the visit">
      {photos.length === 0 ? (
        <p className={styles.empty}>No site photos were uploaded for this visit.</p>
      ) : (
        <>
          <div className={styles.photos}>
            {photos.map((p) => (
              <a key={p.path} href={backendFileUrl(p.path)} target="_blank" rel="noreferrer" className={styles.photo}>
                <Image src={backendFileUrl(p.path)} alt={p.caption} fill sizes="(max-width: 640px) 100vw, 33vw" />
                <span>
                  {p.caption}
                  {p.date && <small>{formatDay(p.date)}</small>}
                </span>
              </a>
            ))}
          </div>
          {project.photos.length > PHOTO_LIMIT && (
            <button type="button" className={styles.more} onClick={() => setAll((v) => !v)}>
              {all ? "Show fewer photos" : `Show all ${project.photos.length} photos`}
            </button>
          )}
        </>
      )}
    </Panel>
  );
};

export default WorkInProgress;
