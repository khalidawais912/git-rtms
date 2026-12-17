import { GAUGE_ZONES } from "../constants";
import { GaugeProps } from "../types";
import { clampPercent } from "../utils";
import styles from "./ProjectLiveView.module.css";

const RADIUS = 90;
const GAP = 1.2;

const point = (value: number) => {
  const angle = Math.PI * (1 - value / 100);
  return { x: 100 + RADIUS * Math.cos(angle), y: 100 - RADIUS * Math.sin(angle) };
};

const arc = (from: number, to: number) => {
  const a = point(from);
  const b = point(to);
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${RADIUS} ${RADIUS} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
};

const Gauge = ({ score, tone }: GaugeProps) => {
  const value = clampPercent(score);
  const knob = point(value);
  const zone = GAUGE_ZONES.find((z) => value <= z.to) ?? GAUGE_ZONES[0];
  const fillFrom = zone.from + (zone.from > 0 ? GAP : 0);

  return (
    <div className={styles.gauge} data-tone={tone}>
      <svg viewBox="0 0 200 112" role="img" aria-label={`MRI score ${score} out of 100`}>
        {GAUGE_ZONES.map((z) => (
          <path
            key={z.tone}
            d={arc(z.from + (z.from > 0 ? GAP : 0), z.to - (z.to < 100 ? GAP : 0))}
            className={styles.gaugeZone}
            data-tone={z.tone}
          />
        ))}
        {value > fillFrom && <path d={arc(fillFrom, value)} className={styles.gaugeFill} data-tone={tone} />}
        <circle cx={knob.x} cy={knob.y} r={8} className={styles.gaugeKnob} />
      </svg>
      <div className={styles.gaugeScore}>
        <b>{Math.round(score)}</b>
        <span>/ 100</span>
      </div>
      <div className={styles.gaugeEnds}>
        <span>0</span>
        <span>100</span>
      </div>
    </div>
  );
};

export default Gauge;
