import { ChartLine } from "lucide-react";
import { TREND_LINES } from "../constants";
import { ProjectViewProps, TrendPoint } from "../types";
import { fixed } from "../utils";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const W = 640;
const H = 280;
const LEFT = 44;
const RIGHT = 72;
const TOP = 16;
const BOTTOM = 34;

const monthYear = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

const ProgressChart = ({ project }: ProjectViewProps) => {
  const points = project.trend.filter((p) => p.date);
  const values = points.flatMap((p) => TREND_LINES.map((l) => p[l.key]).filter((v): v is number => v !== undefined));

  if (points.length === 0 || values.length === 0) {
    return (
      <Panel icon={<ChartLine size={20} />} title="Project Analysis" subtitle="Progress since the start, in %">
        <p className={styles.empty}>No progress has been reported yet.</p>
      </Panel>
    );
  }

  const yMax = Math.max(20, Math.ceil(Math.max(...values) / 20) * 20);
  const times = points.map((p) => Date.parse(p.date));
  const t0 = Math.min(...times);
  const t1 = Math.max(...times);
  const x = (i: number) => LEFT + (t1 > t0 ? (times[i] - t0) / (t1 - t0) : points.length > 1 ? i / (points.length - 1) : 0.5) * (W - LEFT - RIGHT);
  const y = (v: number) => TOP + (1 - v / yMax) * (H - TOP - BOTTOM);
  const ticks = Array.from({ length: yMax / 20 + 1 }, (_, i) => i * 20);
  const line = (key: keyof Omit<TrendPoint, "date">) =>
    points.flatMap((p, i) => (p[key] === undefined ? [] : [`${x(i)},${y(p[key]!)}`])).join(" ");
  const last = points[points.length - 1];

  return (
    <Panel icon={<ChartLine size={20} />} title="Project Analysis" subtitle="Progress since the start, in %">
      <ul className={styles.legend}>
        {TREND_LINES.map((l) => (
          <li key={l.key} data-line={l.key}>
            <span aria-hidden="true" />
            {l.label}
          </li>
        ))}
      </ul>
      <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Planned and achieved physical progress and financial progress over the visits">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={LEFT} x2={W - RIGHT} y1={y(t)} y2={y(t)} className={styles.grid} />
            <text x={LEFT - 8} y={y(t) + 4} textAnchor="end" className={styles.axis}>
              {t}%
            </text>
          </g>
        ))}
        {TREND_LINES.map((l) => (
          <g key={l.key} data-line={l.key}>
            <polyline points={line(l.key)} className={styles.series} data-dashed={l.dashed} />
            {points.map((p, i) =>
              p[l.key] === undefined ? null : <circle key={`${l.key}-${p.date}`} cx={x(i)} cy={y(p[l.key]!)} r={3.5} className={styles.dot} />,
            )}
            {last[l.key] !== undefined && (
              <text x={x(points.length - 1) + 8} y={y(last[l.key]!) + 4} className={styles.endLabel}>
                {fixed(last[l.key])}%
              </text>
            )}
          </g>
        ))}
        <text x={LEFT} y={H - 8} className={styles.axis}>
          {monthYear(points[0].date)}
        </text>
        {points.length > 1 && (
          <text x={W - RIGHT} y={H - 8} textAnchor="end" className={styles.axis}>
            {monthYear(last.date)}
          </text>
        )}
      </svg>
    </Panel>
  );
};

export default ProgressChart;
