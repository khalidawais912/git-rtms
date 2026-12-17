import { formatDay } from "@/features/live-streaming/utils";
import { backendFileUrl } from "@/utils";
import { Eye } from "lucide-react";
import Image from "next/image";
import { ProjectViewProps } from "../types";
import { PanelSize } from "../enums";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const WorkInProgress = ({ project }: ProjectViewProps) => (
  <Panel icon={<Eye size={18} />} title="Work in Progress" detail="Site photos from the visit" size={PanelSize.Wide}>
    {project.photos.length === 0 ? (
      <p className={styles.empty}>No site photos were uploaded for this visit.</p>
    ) : (
      <div className={styles.photos}>
        {project.photos.map((p) => (
          <a key={p.path} href={backendFileUrl(p.path)} target="_blank" rel="noreferrer" className={styles.photo} title={p.caption}>
            <Image src={backendFileUrl(p.path)} alt={p.caption} fill sizes="(max-width: 640px) 100vw, 50vw" />
            <span>
              <em>{p.caption}</em>
              {p.date && <small>{formatDay(p.date)}</small>}
            </span>
          </a>
        ))}
      </div>
    )}
  </Panel>
);

export default WorkInProgress;
