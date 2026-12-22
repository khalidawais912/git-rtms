"use client";
import type { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";
import { CHART_ANIMATION_MS, CHART_POPUP_DELAY_MS, TREND_LINES } from "../constants";
import { useChartReady } from "../hooks";
import { ChartProps, ProjectViewProps } from "../types";
import Card from "./Card";
import KeyChip from "./KeyChip";
import styles from "./ProjectLiveView.module.css";

const ApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const FONT = '"Plus Jakarta Sans", Inter, sans-serif';

const label = (date: string) => {
  const d = new Date(date);
  return Number.isNaN(d.getTime())
    ? date
    : `${d.getFullYear()}-${d.toLocaleDateString("en-US", { month: "short" })}-${String(d.getDate()).padStart(2, "0")}`;
};

const Chart = ({ project, big }: ChartProps) => {
  const ready = useChartReady(big ? CHART_POPUP_DELAY_MS : 0);
  const points = project.trend.filter((p) => p.date);
  const size = big ? 15 : 11;
  const values = points.flatMap((p) => TREND_LINES.map((l) => p[l.key] ?? 0));
  const max = Math.max(20, Math.ceil(Math.max(0, ...values) / 20) * 20);
  const options: ApexOptions = {
    chart: { type: "line", zoom: { enabled: false }, toolbar: { show: false }, animations: { enabled: true, speed: CHART_ANIMATION_MS, animateGradually: { enabled: true, delay: 150 } }, background: "transparent" },
    colors: TREND_LINES.map((l) => l.color),
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: big ? 5 : 4 },
    legend: { show: false },
    grid: { borderColor: "rgba(255,255,255,0.12)", row: { colors: ["#000"], opacity: 0.5 }, padding: { left: size, right: size * 2 } },
    xaxis: {
      categories: points.map((p) => label(p.date)),
      labels: { rotate: 0, hideOverlappingLabels: true, style: { colors: "#fff", fontSize: `${size}px`, fontFamily: FONT, fontWeight: 600 } },
      tooltip: { enabled: false },
    },
    yaxis: { min: 0, max, tickAmount: max / 20, labels: { formatter: (v) => `${Math.round(v)}%`, style: { colors: "#fff", fontSize: `${size}px`, fontFamily: FONT, fontWeight: 600 } } },
    tooltip: { theme: "dark" },
    theme: { mode: "dark" },
  };
  const series = TREND_LINES.map((l) => ({ name: l.label, data: points.map((p) => +(p[l.key] ?? 0).toFixed(2)) }));
  return points.length === 0 ? (
    <p className={styles.empty}>No progress has been reported yet.</p>
  ) : (
    <div className={styles.chart}>
      {ready && <ApexChart type="line" options={options} series={series} height="100%" width="100%" />}
    </div>
  );
};

const ProjectAnalysis = ({ project }: ProjectViewProps) => (
  <Card name="Project Analysis" title="Project Analysis" centerTitle className={styles.grow} popupWidth="72rem" popupScale={1.2}>
    {(big) => (
      <>
        <Chart project={project} big={big} />
        <div className={styles.keys}>
          {TREND_LINES.map((l) => (
            <KeyChip key={l.key} color={l.key}>
              {l.label}
            </KeyChip>
          ))}
        </div>
      </>
    )}
  </Card>
);

export default ProjectAnalysis;
