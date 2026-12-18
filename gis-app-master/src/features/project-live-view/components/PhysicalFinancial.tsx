import { ProgressTone } from "../enums";
import { ProgressRowProps, ProjectViewProps } from "../types";
import Card from "./Card";
import KeyChip from "./KeyChip";
import styles from "./ProjectLiveView.module.css";

const percent = (v?: number) => (v === undefined ? "–" : `${+v.toFixed(2)}%`);

const ProgressRow = ({ label, value, tone }: ProgressRowProps) => (
  <div className={styles.progressRow} data-tone={tone}>
    <span>{label}</span>
    <b>{percent(value)}</b>
  </div>
);

const PhysicalFinancial = ({ project }: ProjectViewProps) => {
  const { plannedPhysical: planned, achievedPhysical: achieved, financialProgress: financial } = project;
  const lag = planned !== undefined && achieved !== undefined ? planned - achieved : undefined;
  const gap = achieved !== undefined && financial !== undefined ? achieved - financial : undefined;

  return (
    <Card name="Physical and Financial Progress" title="Physical Progress" centerTitle className={`${styles.fit} ${styles.progress}`} popupWidth="30rem">
      {() => (
        <>
          <ProgressRow label="Planned Physical Progress" value={planned} tone={ProgressTone.Blue} />
          <ProgressRow label="Actual Physical Progress" value={achieved} tone={ProgressTone.Blue} />
          <ProgressRow
            label={`${lag !== undefined && lag < 0 ? "Lead" : "Lag"} in Physical Progress`}
            value={lag === undefined ? undefined : Math.abs(lag)}
            tone={ProgressTone.Blue}
          />
          <h3>Financial Progress</h3>
          <ProgressRow label="Actual Financial Progress" value={financial} tone={ProgressTone.Amber} />
          <ProgressRow
            label="Actual physical Progress vs Actual Financial Progress"
            value={gap === undefined ? undefined : Math.abs(gap)}
            tone={ProgressTone.Amber}
          />
          <div className={`${styles.keys} ${styles.keysTop} ${styles.keysWide}`}>
            <KeyChip color="behind">Behind in Planned Physical Progress V/S Achieved Physical Progress</KeyChip>
            <KeyChip color="lead">
              {gap !== undefined && gap < 0 ? "Lag" : "Lead"} in Achieved Physical Progress V/S Achieved Financial Progress
            </KeyChip>
          </div>
        </>
      )}
    </Card>
  );
};

export default PhysicalFinancial;
