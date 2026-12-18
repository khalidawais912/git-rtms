"use client";
import type { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";
import { PC1_COLORS } from "../constants";
import { ChartProps, ProjectViewProps } from "../types";
import Card from "./Card";
import KeyChip from "./KeyChip";
import styles from "./ProjectLiveView.module.css";

const ApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const FONT = '"Plus Jakarta Sans", Inter, sans-serif';

const Chart = ({ project, big }: ChartProps) => {
  const revenue = Math.round(project.revenueCost ?? 0);
  const capital = Math.round(project.capitalCost ?? 0);
  const total = revenue + capital;
  const share = (v: number) => (total ? Math.round((v / total) * 100) : 0);
  const size = big ? 16 : 11;
  const options: ApexOptions = {
    chart: { type: "donut", background: "transparent" },
    labels: ["Revenue Cost", "Capital Cost"],
    colors: [PC1_COLORS.revenue, PC1_COLORS.capital],
    stroke: { show: true, width: 1.24, colors: ["#141518"] },
    legend: { show: false },
    plotOptions: { pie: { expandOnClick: false, donut: { size: "65%" } } },
    dataLabels: {
      enabled: true,
      formatter: (_v, s) => `${s.w.globals.series[s.seriesIndex]}M, ${share(s.w.globals.series[s.seriesIndex])}%`,
      style: { fontSize: `${size}px`, fontFamily: FONT, fontWeight: 700, colors: ["#fff"] },
      background: { enabled: false },
      dropShadow: { enabled: true, top: 0, left: 0, blur: 3, opacity: 0.9 },
    },
    tooltip: { theme: "dark" },
    theme: { mode: "dark" },
  };
  return total === 0 ? (
    <p className={styles.empty}>No PC-I split yet.</p>
  ) : (
    <div className={styles.chart}>
      <ApexChart type="donut" options={options} series={[revenue, capital]} height="100%" width="100%" />
    </div>
  );
};

const PcIAnalysis = ({ project }: ProjectViewProps) => (
  <Card name="PC-I Analysis" title="PC-I Analysis" centerTitle className={styles.grow} popupWidth="72rem" popupScale={1.2}>
    {(big) => (
      <>
        <Chart project={project} big={big} />
        <div className={`${styles.keys} ${styles.keysTop}`}>
          <KeyChip color="revenue">Revenue Cost</KeyChip>
          <KeyChip color="capital">Capital Cost</KeyChip>
        </div>
      </>
    )}
  </Card>
);

export default PcIAnalysis;
