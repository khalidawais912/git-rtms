import { backendFileUrl } from "@/utils";
import { Download, FileText, Files } from "lucide-react";
import { ProjectViewProps } from "../types";
import { PanelSize } from "../enums";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const ReportsPanel = ({ project }: ProjectViewProps) => (
  <Panel icon={<Files size={18} />} title="Reports" detail="Project report files" size={PanelSize.Wide} aside={<span className={styles.count}>{project.reports.length}</span>}>
    {project.reports.length === 0 ? (
      <p className={styles.empty}>No report files yet.</p>
    ) : (
      <ul className={styles.files}>
        {project.reports.map((r) => (
          <li key={r.path}>
            <a href={backendFileUrl(r.path)} target="_blank" rel="noreferrer" title={r.name}>
              <span className={styles.fileIcon}>
                <FileText size={16} aria-hidden="true" />
              </span>
              <span className={styles.fileName}>
                {r.name}
                <small>PDF file</small>
              </span>
              <Download size={16} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    )}
  </Panel>
);

export default ReportsPanel;
