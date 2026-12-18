import { backendFileUrl } from "@/utils";
import Image from "next/image";
import { PHOTO_PREVIEW } from "../constants";
import { PopupMotion } from "../enums";
import { ProjectViewProps } from "../types";
import Card from "./Card";
import { ListGridIcons } from "./KeyChip";
import styles from "./ProjectLiveView.module.css";

const WorkInProgress = ({ project }: ProjectViewProps) => (
  <Card
    name="Work in Progress"
    title="Work in Progress"
    className={styles.growMore}
    popupMotion={PopupMotion.Slide}
    head={(big) => (
      <div className={styles.cardHead}>
        <h2>{big ? "Work in Progress" : <button type="button">Work in Progress</button>}</h2>
        <ListGridIcons />
      </div>
    )}
  >
    {(big) =>
      project.photos.length === 0 ? (
        <p className={styles.empty}>No site photos were uploaded for this visit.</p>
      ) : (
        <div className={`${styles.photos} ${big ? styles.scroll : ""}`}>
          {(big ? project.photos : project.photos.slice(0, PHOTO_PREVIEW)).map((p) => (
            <figure key={p.path}>
              <Image src={backendFileUrl(p.path)} alt={p.caption} fill sizes={big ? "50vw" : "15vw"} />
              <figcaption>{p.caption}</figcaption>
            </figure>
          ))}
        </div>
      )
    }
  </Card>
);

export default WorkInProgress;
