import { ProgressBarProps } from "../types";
import { clampPercent } from "../utils";
import styles from "./ProjectLiveView.module.css";

const ProgressBar = ({ value, marker, tone, label }: ProgressBarProps) => (
  <svg className={styles.progressBar} data-row={tone} viewBox="0 0 100 18" preserveAspectRatio="none" role="img" aria-label={label}>
    <rect x={0} y={4} width={100} height={10} className={styles.progressTrack} />
    <rect x={0} y={4} width={clampPercent(value)} height={10} className={styles.progressFill} />
    {marker !== undefined && <rect x={Math.min(clampPercent(marker), 99.4)} y={0} width={0.6} height={18} className={styles.progressMarker} />}
  </svg>
);

export default ProgressBar;
