import { ChevronRight } from "lucide-react";
import { LIVE_PER_SECTION } from "../constants";
import { StatusSectionProps } from "../types";
import styles from "./LiveStreaming.module.css";
import StreamCard from "./StreamCard";
import ToneIcon from "./ToneIcon";

const StatusSection = ({ section, reports, expanded, onToggle }: StatusSectionProps) => {
  const shown = expanded ? reports : reports.slice(0, LIVE_PER_SECTION);
  const headingId = `live-${section.tone}`;

  return (
    <section className={styles.section} data-tone={section.tone} aria-labelledby={headingId}>
      <header className={styles.sectionHead}>
        <span className={styles.sectionIcon}>
          <ToneIcon tone={section.tone} size={26} />
        </span>
        <div>
          <h2 id={headingId}>{section.title}</h2>
          <p>{section.range}</p>
        </div>
        {reports.length > LIVE_PER_SECTION && (
          <button type="button" className={styles.viewAll} onClick={onToggle}>
            {expanded ? `Show latest ${LIVE_PER_SECTION}` : `View all ${section.title} reports`}
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        )}
      </header>

      {shown.length === 0 ? (
        <p className={styles.empty}>No {section.title.toLowerCase()} reports found.</p>
      ) : (
        <div className={styles.grid}>
          {shown.map((report) => (
            <StreamCard key={`${report.id}-${report.visitId}-${report.gsNo}`} report={report} />
          ))}
        </div>
      )}
    </section>
  );
};

export default StatusSection;
