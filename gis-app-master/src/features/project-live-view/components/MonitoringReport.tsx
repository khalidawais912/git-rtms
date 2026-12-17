import { formatDay, initials } from "@/features/live-streaming/utils";
import { FileText } from "lucide-react";
import { ProjectViewProps } from "../types";
import { ordinal } from "../utils";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const MonitoringReport = ({ project }: ProjectViewProps) => (
  <Panel icon={<FileText size={18} />} title="Monitoring report">
    <dl className={styles.reportGrid}>
      <div className={styles.wide}>
        <dt>Sponsoring Ministry / Agency</dt>
        <dd>{project.sponsor || "–"}</dd>
      </div>
      <div>
        <dt>Planned Start Date</dt>
        <dd>{formatDay(project.plannedStart)}</dd>
      </div>
      <div>
        <dt>Planned End Date</dt>
        <dd>{formatDay(project.plannedEnd)}</dd>
      </div>
      <div>
        <dt>Reporting Officer</dt>
        <dd className={styles.person}>
          <span className={styles.avatar}>{initials(project.officer)}</span>
          {project.officer || "–"}
        </dd>
      </div>
      <div>
        <dt>Monitoring Reports</dt>
        <dd>{project.reportNumber ? `${ordinal(project.reportNumber)} Monitoring Report` : "–"}</dd>
      </div>
      <div>
        <dt>Visit Date</dt>
        <dd>{formatDay(project.visitDate)}</dd>
      </div>
      <div>
        <dt>Report Date</dt>
        <dd>{formatDay(project.reportDate)}</dd>
      </div>
    </dl>
  </Panel>
);

export default MonitoringReport;
