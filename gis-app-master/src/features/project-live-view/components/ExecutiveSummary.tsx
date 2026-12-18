import { ProjectViewProps } from "../types";
import Card from "./Card";
import { ListGridIcons } from "./KeyChip";
import styles from "./ProjectLiveView.module.css";

const months = (v: number) => `${Math.abs(v).toFixed(1)} Months`;

const ExecutiveSummary = ({ project }: ProjectViewProps) => {
  const count = project.criticalObservations.length;
  const over = project.timeOverrun !== undefined && project.timeOverrun > 0;
  const budget =
    project.costOverrun === undefined ? "-" : project.costOverrun > 0 ? `Rs ${project.costOverrun.toFixed(2)}M over` : "Yes";

  return (
    <Card name="Executive Summary" title="Executive Summary" className={styles.fit} head={(big) => (
      <div className={styles.cardHead}>
        <h2>{big ? "Executive Summary" : <button type="button">Executive Summary</button>}</h2>
        <ListGridIcons />
      </div>
    )}>
      {() => (
        <div className={`${styles.summary} ${styles.scroll}`}>
          <ul>
            {count > 0 && (
              <li className={styles.row} data-bullet>
                <span>No of Critical Observations</span>
                <span>({count})</span>
              </li>
            )}
            {project.criticalObservations.map((o, i) => (
              <li key={`${i}-${o}`} className={`${styles.row} ${styles.sub}`}>
                -&nbsp;{o}
              </li>
            ))}
            <li className={styles.row} data-bullet>
              <span>{over ? "Expected Time Overrun" : "Expected Before Time"} (at Existing Pace) *</span>
              <span>{project.timeOverrun === undefined ? "-" : months(project.timeOverrun)}</span>
            </li>
            <li className={styles.row} data-bullet>
              <span>Expected Within The Budget **</span>
              <span>{budget}</span>
            </li>
            {project.reDelayDays !== undefined && project.reDelayDays > 0 && (
              <li className={styles.row} data-bullet>
                <span>Delay in R.E Appointment ***</span>
                <span>{project.reDelayDays} Days</span>
              </li>
            )}
            <li className={styles.foot}>* (Time Estimate at Completion - Gestation Period)</li>
            <li className={styles.foot}>** (Estimate Cost at Completion - PC-I Cost)</li>
            <li className={styles.foot}>*** (R.E Appointment Date - Actual Start Date)</li>
          </ul>
        </div>
      )}
    </Card>
  );
};

export default ExecutiveSummary;
