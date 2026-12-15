import { Search, X } from "lucide-react";
import { LIVE_SECTIONS } from "../constants";
import { LiveToolbarProps } from "../types";
import styles from "./LiveStreaming.module.css";

const LiveToolbar = ({ query, onQuery, filter, onFilter, counts }: LiveToolbarProps) => (
  <div className={styles.toolbar}>
    <label className={styles.search}>
      <Search size={20} aria-hidden="true" />
      <input
        type="search"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        placeholder="Search project, GS No., department, location or officer"
        aria-label="Search reports"
      />
      {query && (
        <button type="button" className={styles.clear} onClick={() => onQuery("")} aria-label="Clear search">
          <X size={18} />
        </button>
      )}
    </label>

    <div className={styles.pills} role="group" aria-label="Filter by status">
      <button type="button" className={styles.pill} aria-pressed={filter === "all"} onClick={() => onFilter("all")}>
        All
      </button>
      {LIVE_SECTIONS.map((s) => (
        <button
          key={s.tone}
          type="button"
          className={styles.pill}
          data-tone={s.tone}
          aria-pressed={filter === s.tone}
          onClick={() => onFilter(s.tone)}
        >
          <span className={styles.pillDot} aria-hidden="true" />
          {s.title}
          <span className={styles.pillCount}>{counts[s.tone]}</span>
        </button>
      ))}
    </div>
  </div>
);

export default LiveToolbar;
