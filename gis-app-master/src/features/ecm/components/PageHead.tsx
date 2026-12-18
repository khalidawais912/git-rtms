import { ArrowLeft, House } from "lucide-react";
import Link from "next/link";
import { EcmPageHeadProps } from "../types";
import styles from "./Ecm.module.css";

const PageHead = ({ icon, title, subtitle, back, crumbs, actions }: EcmPageHeadProps) => (
  <>
    <div className={styles.crumbRow}>
      <Link href={back.href} className={styles.btn}>
        <ArrowLeft size={18} /> {back.label}
      </Link>
      <ol className={styles.crumbs} aria-label="Breadcrumb">
        <li>
          <House size={16} aria-hidden="true" />
        </li>
        {crumbs.map((c, i) => (
          <li key={c.label}>
            {i > 0 && <span aria-hidden="true">› </span>}
            {c.href ? <Link href={c.href}>{c.label}</Link> : c.label}
          </li>
        ))}
      </ol>
    </div>
    <div className={styles.pageHead}>
      <span className={styles.pageIcon} aria-hidden="true">
        {icon}
      </span>
      <div className={styles.pageTitle}>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {actions && <div className={styles.pageActions}>{actions}</div>}
    </div>
  </>
);

export default PageHead;
