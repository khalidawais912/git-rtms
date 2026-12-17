import { MapPinned } from "lucide-react";
import dynamic from "next/dynamic";
import { ProjectViewProps } from "../types";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const LocationMap = dynamic(() => import("./LocationMap"), { ssr: false });

const LocationPanel = ({ project }: ProjectViewProps) => (
  <Panel icon={<MapPinned size={18} />} title="Project Location">
    {project.coordinates ? (
      <LocationMap position={project.coordinates} label={project.name} />
    ) : (
      <p className={styles.empty}>The location of this project has not been shared yet.</p>
    )}
  </Panel>
);

export default LocationPanel;
