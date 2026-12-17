import { ArrowLeftRight } from "lucide-react";
import { ProgressRowProps, ProjectViewProps } from "../types";
import { PanelSize } from "../enums";
import Panel from "./Panel";
import ProgressBar from "./ProgressBar";
import styles from "./ProjectLiveView.module.css";

const percent = (value?: number) => (value === undefined ? "–" : `${value.toFixed(2)}%`);

const ProgressRow = ({ label, value, tone }: ProgressRowProps) => (
  <li data-row={tone}>
    <span>{label}</span>
    <b>{percent(value)}</b>
  </li>
);

const PhysicalFinancial = ({ project }: ProjectViewProps) => {
  const { achievedPhysical: achieved, plannedPhysical: planned, financialProgress: financial } = project;
  const lag = achieved !== undefined && planned !== undefined ? planned - achieved : undefined;
  const lead = achieved !== undefined && financial !== undefined ? achieved - financial : undefined;

  return (
    <Panel icon={<ArrowLeftRight size={18} />} title="Physical & Financial Progress" size={PanelSize.Small}>
      <h3 className={styles.groupTitle}>Physical Progress</h3>
      <div className={styles.extraBlock}>
        <ProgressBar value={achieved} marker={planned} tone="achieved" label={`Actual physical progress ${achieved ?? 0}% against the planned ${planned ?? 0}%`} />
      </div>
      <ul className={styles.rows}>
        <ProgressRow label="Planned Physical Progress" value={planned} tone="planned" />
        <ProgressRow label="Actual Physical Progress" value={achieved} tone="achieved" />
        <ProgressRow
          label={lag !== undefined && lag < 0 ? "Lead in Physical Progress" : "Lag in Physical Progress"}
          value={lag === undefined ? undefined : Math.abs(lag)}
          tone="lag"
        />
      </ul>
      <h3 className={styles.groupTitle}>Financial Progress</h3>
      <div className={styles.extraBlock}>
        <ProgressBar value={financial} tone="financial" label={`Actual financial progress ${financial ?? 0}%`} />
      </div>
      <ul className={styles.rows}>
        <ProgressRow label="Actual Financial Progress" value={financial} tone="financial" />
        <ProgressRow
          label="Actual Physical Progress vs Actual Financial Progress"
          value={lead === undefined ? undefined : Math.abs(lead)}
          tone="lead"
        />
      </ul>
      <ul className={styles.rowLegend}>
        <li data-row="lag">Behind in Planned Physical Progress V/S Achieved Physical Progress</li>
        <li data-row="lead">Lead in Achieved Physical Progress V/S Achieved Financial Progress</li>
      </ul>
    </Panel>
  );
};

export default PhysicalFinancial;
