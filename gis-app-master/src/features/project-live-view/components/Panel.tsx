"use client";
import { Maximize2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { PanelSize } from "../enums";
import { PanelProps } from "../types";
import styles from "./ProjectLiveView.module.css";

const Panel = ({ icon, title, subtitle, detail, size = PanelSize.Large, aside, children }: PanelProps) => {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExpanded(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded]);

  return (
    <>
      {expanded && <div className={styles.backdrop} onClick={() => setExpanded(false)} aria-hidden="true" />}
      <section className={styles.panel} aria-label={title} data-expanded={expanded} data-size={size}>
        <header className={styles.panelHead}>
          <span className={styles.panelIcon}>{icon}</span>
          <div className={styles.panelTitle}>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
            {detail && <p className={styles.detail}>{detail}</p>}
          </div>
          {aside}
          <button
            type="button"
            className={styles.expand}
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? `Close ${title}` : `Expand ${title}`}
            title={expanded ? "Close" : "Expand"}
          >
            {expanded ? <X size={16} /> : <Maximize2 size={15} />}
          </button>
        </header>
        {children}
      </section>
    </>
  );
};

export default Panel;
