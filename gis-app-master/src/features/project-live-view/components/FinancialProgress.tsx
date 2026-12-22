"use client";
import type { ApexOptions } from "apexcharts";
import { ArrowUpRight } from "lucide-react";
import dynamic from "next/dynamic";
import { CHART_ANIMATION_MS, CHART_POPUP_DELAY_MS, FINANCE_COLORS } from "../constants";
import { useChartReady } from "../hooks";
import { ChartProps, ProjectViewProps } from "../types";
import Card from "./Card";
import KeyChip from "./KeyChip";
import styles from "./ProjectLiveView.module.css";

const ApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const FONT = '"Plus Jakarta Sans", Inter, sans-serif';

const percentOf = (part?: number, whole?: number) =>
  part !== undefined && whole ? Math.round((part / whole) * 100) : undefined;

const Chart = ({ project, big }: ChartProps) => {
  const ready = useChartReady(big ? CHART_POPUP_DELAY_MS : 0);
  const { pcICost, allocation, releases, utilization } = project;
  const total = pcICost ?? 0;
  const values = [total, allocation ?? 0, releases ?? 0, utilization ?? 0].map((v) => Math.round(v * 10) / 10);
  const shares = [undefined, percentOf(allocation, pcICost), percentOf(releases, allocation), percentOf(utilization, releases)];
  const size = big ? 15 : 11;
  const step = 10 ** Math.floor(Math.log10(Math.max(total, 1) / 2));
  const max = Math.max(1, 2 * step * Math.ceil(Math.max(total, ...values) / 2 / step));
  const text = { colors: "#fff", fontSize: `${size}px`, fontFamily: FONT, fontWeight: 600 };
  const options: ApexOptions = {
    chart: { type: "bar", toolbar: { show: false }, background: "transparent", animations: { enabled: true, speed: CHART_ANIMATION_MS, animateGradually: { enabled: true, delay: 150 } } },
    plotOptions: {
      bar: {
        distributed: true,
        horizontal: true,
        borderRadius: big ? 10 : 0,
        borderRadiusApplication: "end",
        barHeight: big ? "40%" : "22%",
        dataLabels: { position: "bottom" },
      },
    },
    colors: FINANCE_COLORS,
    xaxis: {
      categories: ["Total Cost", "Allocation", "Releases", "Utilization"],
      tickAmount: 2,
      min: 0,
      max,
      labels: { style: text, formatter: (x) => `${Math.round(Number(x))}` },
      axisBorder: { color: "#fff" },
      axisTicks: { color: "#fff" },
    },
    yaxis: { labels: { style: text } },
    dataLabels: {
      enabled: true,
      textAnchor: "start",
      offsetX: 6,
      offsetY: big ? -22 : -14,
      formatter: (v, s) => {
        const i = s.dataPointIndex;
        return ` ${v}M${shares[i] !== undefined ? `, ${shares[i]}%${"*".repeat(i)}` : ""}`;
      },
      style: { fontSize: `${size}px`, fontFamily: FONT, fontWeight: 700, colors: ["#fff"] },
      dropShadow: { enabled: false },
    },
    legend: { show: false },
    grid: { show: false, padding: { top: -size, right: size * 2 } },
    fill: {
      type: "gradient",
      gradient: { shade: "light", type: "horizontal", shadeIntensity: 0.25, gradientToColors: FINANCE_COLORS, opacityFrom: 1, opacityTo: 1 },
    },
    tooltip: { theme: "dark" },
    theme: { mode: "dark" },
  };
  return total === 0 ? (
    <p className={styles.empty}>No financial figures yet.</p>
  ) : (
    <div className={styles.chart}>
      {ready && <ApexChart type="bar" options={options} series={[{ name: "Financial Analysis", data: values }]} height="100%" width="100%" />}
    </div>
  );
};

const FinancialProgress = ({ project }: ProjectViewProps) => (
  <Card
    name="Financial Progress"
    title="Financial Progress"
    className={styles.grow}
    popupWidth="72rem"
    popupScale={1.2}
    head={(big) => (
      <div className={`${styles.cardHead} ${styles.wrap}`}>
        <h2>{big ? "Financial Progress" : <button type="button">Financial Progress</button>}</h2>
        <h2 className={styles.detail}>
          <ArrowUpRight size={18} aria-hidden="true" /> Detail Analysis
        </h2>
      </div>
    )}
  >
    {(big) => (
      <>
        <Chart project={project} big={big} />
        <div className={`${styles.keys} ${styles.keysTop}`}>
          <KeyChip>* % Allocation of Total Cost of PC-I</KeyChip>
          <KeyChip>** % Releases of CY Allocation</KeyChip>
          <KeyChip>*** % Utilization of CY Releases</KeyChip>
        </div>
      </>
    )}
  </Card>
);

export default FinancialProgress;
