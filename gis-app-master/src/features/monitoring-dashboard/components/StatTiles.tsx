"use client";
import { CSSProperties } from "react";
import { PROGRAM_LABEL } from "../constants";
import { ProjectsListState } from "../hooks";
import { MainDashboard, Program, ProjectsModalConfig } from "../types";
import { fmt } from "../utils";
import Icon, { IconName } from "./Icon";
import styles from "./MonitoringDashboard.module.css";
import ProjectsModal from "./ProjectsModal";

interface Props {
  data?: MainDashboard;
  program: Program;
  projects: ProjectsListState;
  role: string;
}

interface Tile {
  config: ProjectsModalConfig;
  value: number;
  title: string;
  note: string;
  icon: IconName;
  color?: string;
}

/** One half of the programme tile's footer: a count that opens its own projects */
interface Part {
  config: ProjectsModalConfig;
  label: string;
  title: string;
  value?: number;
}

interface SplitProps {
  tile: Tile;
  parts: Part[];
  /** Tile class besides .tile: the programme tile's own colours */
  className?: string;
  projects: ProjectsListState;
  role: string;
}

/** A tile whose foot is split in two counts, each opening its own projects */
const SplitTile = ({ tile, parts, className = "", projects, role }: SplitProps) => (
  <div
    className={`${styles.tile} ${className} ${styles.heroSplit}`}
    style={tile.color ? ({ "--tc": tile.color } as CSSProperties) : undefined}
  >
    <ProjectsModal
      config={tile.config}
      projects={projects}
      role={role}
      allowOpen={tile.value !== 0}
      buttonColumn={styles.heroMainCell}
      trigger={
        <button type="button" className={`${styles.click} ${styles.heroMain}`} aria-disabled={tile.value === 0 || undefined}>
          <span className={styles.ti}>
            <Icon name={tile.icon} />
          </span>
          <span className={`${styles.tv} ${styles.num}`}>{fmt(tile.value)}</span>
          <span className={styles.tl}>{tile.title}</span>
          {tile.note && <span className={styles.ts}>{tile.note}</span>}
          <Icon name="arrow" className={styles.tgo} />
        </button>
      }
    />
    <div className={styles.heroFoot}>
      {parts.map((p) => (
        <ProjectsModal
          key={p.config.modalId}
          config={p.config}
          projects={projects}
          role={role}
          allowOpen={!!p.value}
          buttonColumn={styles.heroPartCell}
          trigger={
            <button
              type="button"
              className={`${styles.click} ${styles.heroPart}`}
              title={p.title}
              aria-disabled={!p.value || undefined}
            >
              <small>{p.label}</small>
              <b className={styles.num}>{p.value === undefined ? "–" : fmt(p.value)}</b>
              <span className={styles.heroChev}>
                <Icon name="chevR" />
              </span>
            </button>
          }
        />
      ))}
    </div>
  </div>
);

/**
 * Seven key figures; each opens the projects behind it. The four report tiles follow the MRI bands
 * of 2026-11-30: Good > 75, Average > 50 to 75, Marginal > 25 to 50, Critical ≤ 25. The first (programme) tile also splits its
 * projects into "Cost ≥ 800M" and, of those, "+ Util. ≥ 20%".
 */
const StatTiles = ({ data, program, projects, role }: Props) => {
  // Counts and lists of "Cost ≥ 800M" and "+ Util. ≥ 20%" come from the server (see fetchProjects800M)
  const name = PROGRAM_LABEL[program];
  const tableLabel = program === "cmInitiative" ? "CM Initiatives project Table" : "ADP Projects";

  const hero: Tile = {
    config: {
      modalId: "TotalProjects",
      status: "TotalProject",
      label: tableLabel,
      columns: "cmInitiative",
      rows: "withUtilization",
      allowLink: false,
    },
    value: data?.totalProjects ?? 0,
    title: name,
    note: `${fmt(data?.approved)} approved · ${fmt(data?.unapproved)} awaiting`,
    icon: program === "cmInitiative" ? "star" : "briefcase",
  };

  const parts: Part[] = [
    {
      config: { ...hero.config, modalId: "BigCost", label: `${name}: cost 800M or above`, rows: "raw", source: "800M" },
      label: "Cost ≥ 800M",
      title: "Projects with PC-I cost of 800 million or more",
      value: data?.cost800MAndAbove,
    },
    {
      config: {
        ...hero.config,
        modalId: "BigCostUtil",
        label: `${name}: cost 800M or above, utilization 20% or above`,
        rows: "raw",
        source: "800MUtil20",
      },
      label: "+ Util. ≥ 20%",
      title: "Of those, projects with 20% or more of the cost used",
      value: data?.cost800MAndAboveUtilization20Plus,
    },
  ];

  const monitored: Tile = {
    config: { modalId: "noOfProjects", status: "NoOfProject", label: "Projects", columns: "noOfProjects" },
    value: data?.noofProject ?? 0,
    title: "Projects monitored",
    note: "",
    icon: "folder",
    color: "var(--info)",
  };

  // MainDashboard umbralla / single, with the lists the Project status panel already opens
  const monitoredParts: Part[] = [
    {
      config: {
        modalId: "MonitoredMultiple",
        status: "umbralla",
        label: "Punjab / Multiple District Projects",
        columns: "cmAdp",
        allowLink: false,
      },
      label: "Punjab / Multiple District",
      title: "Projects spread over Punjab or more than one district (umbrella)",
      value: data?.umbralla,
    },
    {
      config: { modalId: "MonitoredSingle", status: "single", label: "Single Site Projects", columns: "cmAdp", allowLink: false },
      label: "Single site",
      title: "Projects at one site",
      value: data?.single,
    },
  ];

  const tiles: Tile[] = [
    {
      config: { modalId: "noOfVisits", status: "BeingMonitored", label: "Visits", columns: "reports" },
      value: data?.monitoredProjects ?? 0,
      title: "Site visits",
      note: "To monitored projects",
      icon: "route",
      color: "var(--teal)",
    },
    {
      config: { modalId: "Good", status: "OnTrack", label: "Good Projects", columns: "reports" },
      value: data?.defineLimitProjects ?? 0,
      title: "Good reports",
      note: "Above 75 points",
      icon: "check",
      color: "var(--good)",
    },
    {
      config: { modalId: "Average", status: "OffTrack", label: "Average Projects", columns: "reports" },
      value: data?.needConsidrationProjects ?? 0,
      title: "Average reports",
      note: "Above 50 – 75 points",
      icon: "clock",
      color: "var(--average)",
    },
    {
      config: { modalId: "Marginal", status: "Marginal", label: "Marginal Projects", columns: "reports" },
      value: data?.marginalProjects ?? 0,
      title: "Marginal reports",
      note: "Above 25 – 50 points",
      icon: "alert",
      color: "var(--marginal)",
    },
    {
      config: { modalId: "Critical", status: "Critical", label: "Critical Projects", columns: "reports" },
      value: data?.criticalProjects ?? 0,
      title: "Critical reports",
      note: "25 points or less",
      icon: "ban",
      color: "var(--critical)",
    },
  ];

  return (
    <section className={styles.tiles} aria-label="Key figures">
      <SplitTile tile={hero} parts={parts} className={styles.hero} projects={projects} role={role} />
      <SplitTile tile={monitored} parts={monitoredParts} projects={projects} role={role} />

      {tiles.map((t) => (
        <ProjectsModal
          key={t.config.modalId}
          config={t.config}
          projects={projects}
          role={role}
          allowOpen={t.value !== 0}
          trigger={
            <button
              type="button"
              className={`${styles.click} ${styles.tile}`}
              style={t.color ? ({ "--tc": t.color } as CSSProperties) : undefined}
              aria-disabled={t.value === 0 || undefined}
            >
              <span className={styles.ti}>
                <Icon name={t.icon} />
              </span>
              <span className={`${styles.tv} ${styles.num}`}>{fmt(t.value)}</span>
              <span className={styles.tl}>{t.title}</span>
              <span className={`${styles.ts} ${styles.tband}`}>{t.note}</span>
              <Icon name="arrow" className={styles.tgo} />
            </button>
          }
        />
      ))}
    </section>
  );
};

export default StatTiles;
