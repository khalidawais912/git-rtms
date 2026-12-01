import { CSSProperties, ReactNode } from "react";
import Icon, { IconName } from "./Icon";
import styles from "./MonitoringDashboard.module.css";

interface Props {
  icon: IconName;
  value: ReactNode;
  label: string;
  color: string;
  className?: string;
  badge?: number;
  disabled?: boolean;
  as?: "button" | "span";
}

const MiniCard = ({
  icon,
  value,
  label,
  color,
  className = "",
  badge,
  disabled,
  as = "button",
}: Props) => {
  const Tag = as;
  return (
    <Tag
      {...(as === "button" ? { type: "button" as const } : {})}
      className={`${styles.click} ${styles.mini} ${className}`}
      style={{ "--tc": color } as CSSProperties}
      aria-disabled={disabled || undefined}
    >
      <span className={styles.mi}>
        <Icon name={icon} />
      </span>
      <span>
        <b className={styles.num}>{value}</b>
        <small>{label}</small>
      </span>
      {!!badge && <span className={`${styles.badge} ${styles.num}`}>{badge}</span>}
    </Tag>
  );
};

export default MiniCard;
