import { ChevronUp, Ellipsis } from "lucide-react";
import { LIVE_PER_ROW } from "../constants";
import { StatusSectionProps } from "../types";
import styles from "./LiveStreaming.module.css";
import StreamCard from "./StreamCard";
import ToneIcon from "./ToneIcon";

const StatusSection = ({ section, reports, visible, onMore, onLess }: StatusSectionProps) => {
  const shown = reports.slice(0, visible);
  const left = reports.length - shown.length;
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
        {reports.length > 0 && (
          <span className={styles.shownCount}>
            {shown.length} of {reports.length}
          </span>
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

      {(left > 0 || shown.length > LIVE_PER_ROW) && (
        <div className={styles.moreRow}>
          {left > 0 && (
            <button type="button" className={styles.more} onClick={onMore} aria-label={`Show more ${section.title} reports`}>
              <Ellipsis size={18} aria-hidden="true" />
              More
              <small>{left} more</small>
            </button>
          )}
          {shown.length > LIVE_PER_ROW && (
            <button type="button" className={styles.less} onClick={onLess}>
              <ChevronUp size={18} aria-hidden="true" />
              Show less
            </button>
          )}
        </div>
      )}
    </section>
  );
};

export default StatusSection;
