import { ECM_STATUS_LABEL } from "../constants";
import { EcmStatusPillProps } from "../types";
import styles from "./Ecm.module.css";

const StatusPill = ({ status }: EcmStatusPillProps) => (
  <span className={styles.statusPill} data-status={status}>
    {ECM_STATUS_LABEL[status]}
  </span>
);

export default StatusPill;
