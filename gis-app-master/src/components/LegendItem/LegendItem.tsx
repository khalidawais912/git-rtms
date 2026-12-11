import styles from "./LegendItem.module.css";
import { LegendItemProps, LegendShape } from "./types";

const LegendItem = ({ tone, label, shape = LegendShape.Circle }: LegendItemProps) => (
  <div className={styles.item}>
    <span className={styles.dot} data-tone={tone} data-shape={shape} aria-hidden="true" />
    {label}
  </div>
);

export default LegendItem;
