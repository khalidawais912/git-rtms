import { backendFileUrl } from "@/utils";
import { Download, FileText, Files } from "lucide-react";
import { ProjectViewProps } from "../types";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const ReportsPanel = ({ project }: ProjectViewProps) => (
  <Panel
    icon={<Files size={22} />}
    title="Reports"
    subtitle="Project report files"
    aside={<span className={styles.count}>{project.reports.length}</span>}
  >
    {project.reports.length === 0 ? (
      <p className={styles.empty}>No report files yet.</p>
    ) : (
      <ul className={styles.files}>
        {project.reports.map((r) => (
          <li key={r.path}>
            <a href={backendFileUrl(r.path)} target="_blank" rel="noreferrer">
              <span className={styles.fileIcon}>
                <FileText size={20} aria-hidden="true" />
              </span>
              <span className={styles.fileName}>
                {r.name}
                <small>PDF file</small>
              </span>
              <Download size={18} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    )}
  </Panel>
);

export default ReportsPanel;
