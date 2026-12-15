import { GaugeProps } from "../types";
import { clampPercent } from "../utils";
import styles from "./ProjectLiveView.module.css";

const RADIUS = 90;
const ARC = Math.PI * RADIUS;
const PATH = `M 10 100 A ${RADIUS} ${RADIUS} 0 0 1 190 100`;

const Gauge = ({ score, tone }: GaugeProps) => {
  const value = clampPercent(score);
  const angle = Math.PI * (1 - value / 100);
  const knobX = 100 + RADIUS * Math.cos(angle);
  const knobY = 100 - RADIUS * Math.sin(angle);

  return (
    <div className={styles.gauge} data-tone={tone}>
      <svg viewBox="0 0 200 112" role="img" aria-label={`MRI score ${score} out of 100`}>
        <path d={PATH} className={styles.gaugeTrack} pathLength={ARC} />
        <path d={PATH} className={styles.gaugeFill} pathLength={ARC} strokeDasharray={`${(value / 100) * ARC} ${ARC}`} />
        <circle cx={knobX} cy={knobY} r={9} className={styles.gaugeKnob} />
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
