"use client";
import LegendItem from "@/components/LegendItem/LegendItem";
import { LegendItemProps, LegendTone } from "@/components/LegendItem/types";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { fetchDistrictProjects, isProjectMonitored } from "../services";
import { DistrictList, DistrictProjects } from "../types";
import Icon from "./Icon";
import styles from "./MonitoringDashboard.module.css";
import type { BaseLayer } from "./VisitsMapCanvas";

const FINDING_LEGEND: Pick<LegendItemProps, "tone" | "label">[] = [
  { tone: LegendTone.Good, label: "Good — above 75 points" },
  { tone: LegendTone.Average, label: "Average — above 50 to 75" },
  { tone: LegendTone.Marginal, label: "Marginal — above 25 to 50" },
  { tone: LegendTone.Critical, label: "Critical — 25 points or less" },
];

const VisitsMapCanvas = dynamic(() => import("./VisitsMapCanvas"), {
  ssr: false,
  loading: () => <div className={styles.mapLoading}>Loading map…</div>,
});

interface Props {
  districts: DistrictList[];
  selectedDistrictName?: string;
  onSelectDistrict: (districtName: string) => void;
  onClearDistrict: () => void;
  liveHref: string;
}

const VisitsMap = ({ districts, selectedDistrictName, onSelectDistrict, onClearDistrict, liveHref }: Props) => {
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const [baseLayer, setBaseLayer] = useState<BaseLayer>("map");
  const [activeDistrict, setActiveDistrict] = useState<DistrictList | null>(null);
  const [districtProjects, setDistrictProjects] = useState<DistrictProjects[]>([]);
  const [tipOpen, setTipOpen] = useState(false);

  useEffect(() => {
    if (activeDistrict && selectedDistrictName !== activeDistrict.districtName) {
      setActiveDistrict(null);
      setDistrictProjects([]);
    }
  }, [selectedDistrictName, activeDistrict]);

  const handleDistrictClick = async (district: DistrictList) => {
    if (activeDistrict?.id === district.id) return handleBack();

    setActiveDistrict(district);
    setTipOpen(false);
    onSelectDistrict(district.districtName);
    try {
      setDistrictProjects(await fetchDistrictProjects(district.id));
    } catch (err) {
      console.error("District projects error:", err);
      setDistrictProjects([]);
    }
  };

  const handleBack = () => {
    setActiveDistrict(null);
    setDistrictProjects([]);
    onClearDistrict();
  };

  const handleProjectClick = async (projectId: number) => {
    try {
      if (await isProjectMonitored(projectId)) {
        router.push(`/projectDetailsDashboard/${projectId}`);
        return;
      }
    } catch (err) {
      console.error("Project dashboard error:", err);
    }
    toast.error("This Project is not yet Monitored");
  };

  const toggleFullscreen = () => {
    const card = cardRef.current;
    if (!card) return;
    if (document.fullscreenElement === card) document.exitFullscreen();
    else card.requestFullscreen?.();
  };

  return (
    <div ref={cardRef} className={`${styles.map2} ${tipOpen ? styles.tipOpen : ""}`}>
      <Toaster />
      <VisitsMapCanvas
        districts={districts}
        activeDistrict={activeDistrict}
        districtProjects={districtProjects}
        baseLayer={baseLayer}
        onDistrictClick={handleDistrictClick}
        onProjectClick={handleProjectClick}
        onTooltip={setTipOpen}
      />

      <div className={styles.mapFloat}>
        <span className={styles.mapTitle}>
          <Icon name="pin" />
          {activeDistrict ? activeDistrict.districtName : "Where we visited"}
        </span>
        <div className={styles.seg}>
          {(["map", "sat"] as const).map((layer) => (
            <button
              key={layer}
              type="button"
              className={baseLayer === layer ? styles.active : ""}
              onClick={() => setBaseLayer(layer)}
            >
              {layer === "map" ? "Map" : "Satellite"}
            </button>
          ))}
        </div>
        <Link href={liveHref} target="_blank" className={styles.liveBtn}>
          <span className={styles.liveDot} />
          Live Streaming
        </Link>
        {activeDistrict && (
          <button type="button" className={`${styles.backBtn} ${styles.pushRight}`} onClick={handleBack}>
            <Icon name="back" />
            All districts
          </button>
        )}
        <button
          type="button"
          className={`${styles.sqBtn} ${activeDistrict ? "" : styles.pushRight}`}
          onClick={toggleFullscreen}
          title="Full screen"
          aria-label="Show map full screen"
        >
          <Icon name="expand" />
        </button>
      </div>

      <div className={styles.legend}>
        <h4>Report finding</h4>
        {FINDING_LEGEND.map((item) => (
          <LegendItem key={item.tone} tone={item.tone} label={item.label} />
        ))}
        <div className={styles.hint}>Point at a circle to see district details</div>
      </div>
    </div>
  );
};

export default VisitsMap;
