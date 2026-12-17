"use client";
import Loader from "@/components/Loader/Loader";
import { LegendTone } from "@/components/LegendItem/types";
import { ArrowLeft, LayoutGrid, Maximize2, Minimize2, Moon, Sun, Video } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { LIVE_PER_ROW, LIVE_SECTIONS } from "../constants";
import { LiveTheme } from "../enums";
import { useFullscreen, useLiveReports, useLiveTheme } from "../hooks";
import { DEFAULT_LIVE_QUERY } from "../link";
import { PROGRAM_LABEL } from "@/features/monitoring-dashboard/constants";
import { LiveFilter, LiveStreamingProps } from "../types";
import { emptyReports, matchesSearch } from "../utils";
import LiveToolbar from "./LiveToolbar";
import styles from "./LiveStreaming.module.css";
import StatusSection from "./StatusSection";

const LiveStreaming = ({ query = DEFAULT_LIVE_QUERY }: LiveStreamingProps) => {
  const pageRef = useRef<HTMLDivElement>(null);
  const { reports, error } = useLiveReports(query);
  const { theme, toggle: toggleTheme } = useLiveTheme();
  const fullscreen = useFullscreen(pageRef);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<LiveFilter>("all");
  const [visible, setVisible] = useState<Partial<Record<LegendTone, number>>>({});

  const matching = useMemo(() => {
    const out = emptyReports();
    if (reports) LIVE_SECTIONS.forEach((s) => (out[s.tone] = reports[s.tone].filter((r) => matchesSearch(r, search))));
    return out;
  }, [reports, search]);

  const counts = useMemo(
    () => Object.fromEntries(LIVE_SECTIONS.map((s) => [s.tone, matching[s.tone].length])) as Record<LegendTone, number>,
    [matching],
  );

  const sections = LIVE_SECTIONS.filter((s) => filter === "all" || filter === s.tone);
  const dark = theme === LiveTheme.Dark;

  return (
    <div ref={pageRef} className={styles.page} data-theme={theme}>
      <header className={styles.header}>
        <Link href="/dashboard" className={styles.back}>
          <ArrowLeft size={20} aria-hidden="true" /> Back to Dashboard
        </Link>
        <span className={styles.liveIcon}>
          <Video size={24} aria-hidden="true" />
        </span>
        <div className={styles.heading}>
          <h1>Live Streaming</h1>
          <p>Drone videos of the latest issued reports · {PROGRAM_LABEL[query.program]}
            {query.filters.length > 0 && ` · ${query.filters.length} filter${query.filters.length === 1 ? "" : "s"} applied`}
          </p>
        </div>
        <div className={styles.actions}>
          <span className={styles.gridTag}>
            <LayoutGrid size={18} aria-hidden="true" /> Grid
          </span>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Light mode" : "Dark mode"}
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={fullscreen.toggle}
            aria-label={fullscreen.active ? "Exit full screen" : "Full screen"}
            title={fullscreen.active ? "Exit full screen" : "Full screen"}
          >
            {fullscreen.active ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>
        </div>
      </header>

      <LiveToolbar query={search} onQuery={setSearch} filter={filter} onFilter={setFilter} counts={counts} />

      {error ? (
        <p className={styles.empty}>The reports could not be loaded. Please try again.</p>
      ) : !reports ? (
        <Loader />
      ) : (
        sections.map((section) => (
          <StatusSection
            key={section.tone}
            section={section}
            reports={matching[section.tone]}
            visible={visible[section.tone] ?? LIVE_PER_ROW}
            onMore={() => setVisible((now) => ({ ...now, [section.tone]: (now[section.tone] ?? LIVE_PER_ROW) + LIVE_PER_ROW }))}
            onLess={() => setVisible((now) => ({ ...now, [section.tone]: LIVE_PER_ROW }))}
          />
        ))
      )}
    </div>
  );
};

export default LiveStreaming;
