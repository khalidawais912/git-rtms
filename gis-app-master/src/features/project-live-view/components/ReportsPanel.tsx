import { backendFileUrl } from "@/utils";
import { Download, FileText } from "lucide-react";
import { ProjectViewProps } from "../types";
import Card from "./Card";
import styles from "./ProjectLiveView.module.css";

const ReportsPanel = ({ project }: ProjectViewProps) => (
  <Card
    name="Reports"
    title="Reports"
    className={`${styles.reports} ${styles.growMore}`}
    popupWidth="30rem"
    head={(big) => (
      <header className={styles.boxHead}>
        <div>
          <h2>{big ? "Reports" : <button type="button">Reports</button>}</h2>
          <b>{project.reports.length}</b>
        </div>
        <p>Here you can explore Project Report files.</p>
      </header>
    )}
  >
    {() => (
      <ul className={`${styles.files} ${styles.scroll}`} aria-label="Project Report files">
        {project.reports.length === 0 ? (
          <li className={styles.muted}>No report files yet.</li>
        ) : (
          project.reports.map((r) => (
            <li key={r.path}>
              <span>
                <FileText size={16} aria-hidden="true" />
              </span>
              <em title={r.name}>{r.name}</em>
              <a href={backendFileUrl(r.path)} target="_blank" rel="noreferrer" title={`Download ${r.name}`} aria-label={`Download ${r.name}`}>
                <Download size={16} />
              </a>
            </li>
          ))
        )}
      </ul>
    )}
  </Card>
);

export default ReportsPanel;
