import { PanelProps } from "../types";
import styles from "./ProjectLiveView.module.css";

const Panel = ({ icon, title, subtitle, aside, children }: PanelProps) => (
  <section className={styles.panel} aria-label={title}>
    <header className={styles.panelHead}>
      <span className={styles.panelIcon}>{icon}</span>
      <div className={styles.panelTitle}>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {aside}
    </header>
    {children}
  </section>
);

export default Panel;
