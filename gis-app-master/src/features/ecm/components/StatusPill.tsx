import { ECM_DECISION_LABEL, ECM_STATUS_LABEL } from "../constants";
import { EcmDecisionPillProps, EcmStatusPillProps } from "../types";
import styles from "./Ecm.module.css";

const StatusPill = ({ status, label }: EcmStatusPillProps) => (
  <span className={styles.statusPill} data-status={status}>
    {label || ECM_STATUS_LABEL[status]}
  </span>
);

export const DecisionPill = ({ decision, label }: EcmDecisionPillProps) => (
  <span className={styles.statusPill} data-decision={decision}>
    {label || ECM_DECISION_LABEL[decision]}
  </span>
);

export default StatusPill;
