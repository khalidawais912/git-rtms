import { MeterProps } from "../types";
import { clampPercent } from "../utils";
import styles from "./ProjectLiveView.module.css";

const Meter = ({ label, value, percent, tone, note }: MeterProps) => (
  <div className={styles.meter} data-bar={tone}>
    <div className={styles.meterHead}>
      <span className={styles.meterLabel}>
        <span className={styles.swatch} aria-hidden="true" />
        {label}
      </span>
      <span className={styles.meterValue}>{value}</span>
    </div>
    <progress className={styles.bar} max={100} value={clampPercent(percent)} aria-hidden="true" />
    {note && <p className={styles.meterNote}>{note}</p>}
  </div>
);

export default Meter;
