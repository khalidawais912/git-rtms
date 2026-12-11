import LegendItem from "@/components/LegendItem/LegendItem";
import { OUTCOME_LABEL, OUTCOME_TONE, OUTCOMES } from "../outcomes";
import { OutcomeLegendProps } from "../types";
import styles from "./EvaluationLeafletMap.module.css";

const OutcomeLegend = ({ title, hint, shape }: OutcomeLegendProps) => (
  <div className={styles.box}>
    <h4>{title}</h4>
    {OUTCOMES.map((outcome) => (
      <LegendItem key={outcome} tone={OUTCOME_TONE[outcome]} label={OUTCOME_LABEL[outcome]} shape={shape} />
    ))}
    <div className={styles.hint}>{hint}</div>
  </div>
);

export default OutcomeLegend;
