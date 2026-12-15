import { ClipboardList, Clock, TriangleAlert, Wallet } from "lucide-react";
import { ProjectViewProps } from "../types";
import { fixed } from "../utils";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const ExecutiveSummary = ({ project }: ProjectViewProps) => {
  const count = project.criticalObservations.length;
  const late = project.timeOverrun !== undefined && project.timeOverrun > 0;
  const over = project.costOverrun !== undefined && project.costOverrun > 0;

  return (
    <Panel icon={<ClipboardList size={22} />} title="Executive Summary">
      <ul className={styles.summary}>
        <li data-alert={count > 0}>
          <span className={styles.summaryIcon}>
            <TriangleAlert size={20} aria-hidden="true" />
          </span>
          <div>
            <b>Critical observations</b>
            {count === 0 ? (
              <p>No critical observation in this report</p>
            ) : (
              <ul className={styles.observations}>
                {project.criticalObservations.map((o, i) => (
                  <li key={`${i}-${o}`}>{o}</li>
                ))}
              </ul>
            )}
          </div>
          <strong>{count}</strong>
        </li>
        <li data-alert={late}>
          <span className={styles.summaryIcon}>
            <Clock size={20} aria-hidden="true" />
          </span>
          <div>
            <b>Expected time overrun *</b>
            <p>At the existing pace</p>
          </div>
          <strong>
            {project.timeOverrun === undefined ? "Not calculated yet" : late ? `${fixed(project.timeOverrun)} months` : "None"}
          </strong>
        </li>
        <li data-alert={over}>
          <span className={styles.summaryIcon}>
            <Wallet size={20} aria-hidden="true" />
          </span>
          <div>
            <b>Expected within the budget **</b>
            <p>
              {project.costOverrun === undefined
                ? "Not calculated yet"
                : over
                  ? "Expected to cost more than the PC-I"
                  : "Expected to finish within the PC-I cost"}
            </p>
          </div>
          <strong>
            {project.costOverrun === undefined
              ? ""
              : over
                ? `Rs ${fixed(project.costOverrun, 2)} M over`
                : "Within budget"}
          </strong>
        </li>
      </ul>
      <p className={styles.footnote}>
        * Time estimate at completion – gestation period
        <br />** Estimate cost at completion – PC-I cost
      </p>
    </Panel>
  );
};

export default ExecutiveSummary;
