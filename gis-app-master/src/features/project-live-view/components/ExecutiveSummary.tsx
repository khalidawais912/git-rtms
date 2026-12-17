import { CalendarClock, ClipboardList, Clock, TriangleAlert, UserCheck } from "lucide-react";
import { ProjectViewProps } from "../types";
import { fixed } from "../utils";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const ExecutiveSummary = ({ project }: ProjectViewProps) => {
  const count = project.criticalObservations.length;
  const late = project.timeOverrun !== undefined && project.timeOverrun > 0;
  const over = project.costOverrun !== undefined && project.costOverrun > 0;
  const reLate = project.reDelayDays !== undefined && project.reDelayDays > 0;

  return (
    <Panel icon={<ClipboardList size={18} />} title="Executive Summary">
      <ul className={styles.summary}>
        <li data-alert={count > 0}>
          <span className={styles.summaryIcon}>
            <TriangleAlert size={17} aria-hidden="true" />
          </span>
          <div>
            <b>No. of Critical Observations</b>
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
            <Clock size={17} aria-hidden="true" />
          </span>
          <div>
            <b>Expected Time Overrun (at Existing Pace) *</b>
            {project.timeOverrun === undefined && <p>Not calculated yet</p>}
          </div>
          {project.timeOverrun !== undefined && <strong>{late ? `${fixed(project.timeOverrun)} months` : "None"}</strong>}
        </li>
        <li data-alert={over}>
          <span className={styles.summaryIcon}>
            <CalendarClock size={17} aria-hidden="true" />
          </span>
          <div>
            <b>Expected Within the Budget **</b>
            <p>
              {project.costOverrun === undefined
                ? "Not calculated yet"
                : over
                  ? "Expected to cost more than the PC-I"
                  : "Expected to finish within the PC-I cost"}
            </p>
          </div>
          {project.costOverrun !== undefined && (
            <strong>{over ? `Rs ${fixed(project.costOverrun, 2)} M over` : "Within budget"}</strong>
          )}
        </li>
        <li data-alert={reLate} className={styles.extra}>
          <span className={styles.summaryIcon}>
            <UserCheck size={17} aria-hidden="true" />
          </span>
          <div>
            <b>Delay in R.E Appointment ***</b>
            <p>
              {project.reDelayDays !== undefined
                ? reLate
                  ? "R.E appointed after the actual start"
                  : "R.E appointed before the actual start"
                : project.reHired
                  ? `R.E appointment date: ${project.reHired}`
                  : "R.E appointment date not shared"}
            </p>
          </div>
          {project.reDelayDays !== undefined && <strong>{reLate ? `${project.reDelayDays} days` : "None"}</strong>}
        </li>
      </ul>
      <p className={`${styles.footnote} ${styles.extra}`}>
        * Time estimate at completion – gestation period
        <br />** Estimate cost at completion – PC-I cost
        <br />*** R.E appointment date – actual start date
      </p>
    </Panel>
  );
};

export default ExecutiveSummary;
