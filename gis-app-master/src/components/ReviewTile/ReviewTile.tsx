import { ChevronRight } from "lucide-react";
import Link from "next/link";
import styles from "./ReviewTile.module.css";
import { ReviewTileProps } from "./types";

const ReviewTile = ({ href, icon, value, label, tone, badge }: ReviewTileProps) => (
  <Link href={href} target="_blank" className={styles.tile} data-tone={tone}>
    <span className={styles.icon} aria-hidden="true">
      {icon}
    </span>
    <span className={styles.body}>
      <b>{value ?? "–"}</b>
      <small>{label}</small>
    </span>
    {!!badge && (
      <span className={styles.badge} aria-label={`${badge} waiting for you`}>
        {badge}
      </span>
    )}
    <span className={styles.go} aria-hidden="true">
      <ChevronRight size={18} />
    </span>
  </Link>
);

export default ReviewTile;
