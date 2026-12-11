"use client";
import { LegendShape } from "@/components/LegendItem/types";
import Icon from "@/features/monitoring-dashboard/components/Icon";
import mon from "@/features/monitoring-dashboard/components/MonitoringDashboard.module.css";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { EvaluationOutcomeMapProps, OutcomeKind, OutcomeSource } from "../types";
import type { BaseLayer } from "./EvaluationLeafletCanvas";
import styles from "./EvaluationLeafletMap.module.css";
import { outcomePins, projectPins } from "./outcome";
import OutcomeLegend from "./OutcomeLegend";

const EvaluationLeafletCanvas = dynamic(() => import("./EvaluationLeafletCanvas"), {
  ssr: false,
  loading: () => <div className={mon.mapLoading}>Loading map…</div>,
});

const pinsOf = (source: OutcomeSource | undefined, kind: OutcomeKind) =>
  source?.evaluatedProjectsMap
    ? projectPins(source.evaluatedProjectsMap, kind)
    : outcomePins(source?.districtList ?? [], kind);

const EvaluationOutcomeMap = ({ evaluation, impact }: EvaluationOutcomeMapProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [baseLayer, setBaseLayer] = useState<BaseLayer>("map");
  const pins = useMemo(() => [...pinsOf(evaluation, "evaluation"), ...pinsOf(impact, "impact")], [evaluation, impact]);

  const toggleFullscreen = () => {
    const card = cardRef.current;
    if (!card) return;
    if (document.fullscreenElement === card) document.exitFullscreen();
    else card.requestFullscreen?.();
  };

  return (
    <div ref={cardRef} className={mon.map2}>
      <EvaluationLeafletCanvas pins={pins} baseLayer={baseLayer} className={mon.mapCanvas} />

      <div className={mon.mapFloat}>
        <span className={mon.mapTitle}>
          <Icon name="pin" />
          Where we evaluated
        </span>
        <div className={mon.seg}>
          {(["map", "sat"] as const).map((layer) => (
            <button
              key={layer}
              type="button"
              className={baseLayer === layer ? mon.active : ""}
              onClick={() => setBaseLayer(layer)}
            >
              {layer === "map" ? "Map" : "Satellite"}
            </button>
          ))}
        </div>
        <Link href="/projects-live-view" target="_blank" className={mon.liveBtn}>
          <span className={mon.liveDot} />
          Live Streaming
        </Link>
        <button
          type="button"
          className={styles.fullscreen}
          onClick={toggleFullscreen}
          title="Full screen"
          aria-label="Show map full screen"
        >
          <Icon name="expand" />
        </button>
      </div>

      <div className={styles.legends}>
        <OutcomeLegend title="Evaluation outcome" hint="Pins · against submitted PC-IV" shape={LegendShape.Circle} />
        <OutcomeLegend title="Impact evaluation outcome" hint="Diamonds · against submitted PC-V" shape={LegendShape.Diamond} />
      </div>
    </div>
  );
};

export default EvaluationOutcomeMap;
