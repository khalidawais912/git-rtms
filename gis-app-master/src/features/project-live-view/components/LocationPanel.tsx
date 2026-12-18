import dynamic from "next/dynamic";
import { ProjectViewProps } from "../types";
import { coordinatesFor } from "../utils";
import Card from "./Card";
import styles from "./ProjectLiveView.module.css";

const LocationMap = dynamic(() => import("./LocationMap"), { ssr: false });

const LocationPanel = ({ project }: ProjectViewProps) => {
  const position = coordinatesFor(project);
  return (
    <Card
      name="Project Location"
      title="Project Location"
      className={`${styles.map} ${styles.grow}`}
      popupWidth="72rem"
      popupScale={1.2}
      head={(big) => (
        <header className={`${styles.boxHead} ${styles.center}`}>
          <h2>{big ? "Project Location" : <button type="button">Project Location</button>}</h2>
        </header>
      )}
    >
      {() =>
        position ? (
          <div className={styles.mapBox} data-stop>
            <LocationMap position={position} label={project.name} />
          </div>
        ) : (
          <p className={styles.empty}>The location of this project has not been shared yet.</p>
        )
      }
    </Card>
  );
};

export default LocationPanel;
