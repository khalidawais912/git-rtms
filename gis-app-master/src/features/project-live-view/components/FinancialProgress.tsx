import { formatCost } from "@/features/live-streaming/utils";
import { ChartColumn } from "lucide-react";
import { ProjectViewProps } from "../types";
import { fixed, ratio } from "../utils";
import { PanelSize } from "../enums";
import Meter from "./Meter";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const money = (v?: number) => (
  <>
    {formatCost(v)} {v !== undefined && <small>Rs M</small>}
  </>
);

const share = (part?: number, whole?: number, text = "") => {
  const r = ratio(part, whole);
  return r === undefined ? undefined : (
    <>
      <b>{fixed(r)}%</b> {text}
    </>
  );
};

const FinancialProgress = ({ project }: ProjectViewProps) => {
  const { pcICost, allocation, releases, utilization, capitalCost, revenueCost } = project;
  const split = (capitalCost ?? 0) + (revenueCost ?? 0);
  const capitalShare = ratio(capitalCost ?? 0, split);

  return (
    <Panel icon={<ChartColumn size={18} />} title="Financial Progress" detail="Rs million · bars on the PC-I cost scale" size={PanelSize.Medium}>
      <Meter label="Total Cost" value={money(pcICost)} percent={pcICost ? 100 : 0} tone="cost" />
      <Meter
        label="Allocation"
        value={money(allocation)}
        percent={ratio(allocation, pcICost) ?? 0}
        tone="allocation"
        note={share(allocation, pcICost, "Allocation of Total Cost of PC-I")}
      />
      <Meter
        label="Releases"
        value={money(releases)}
        percent={ratio(releases, pcICost) ?? 0}
        tone="releases"
        note={share(releases, allocation, "Releases of CY Allocation")}
      />
      <Meter
        label="Utilization"
        value={money(utilization)}
        percent={ratio(utilization, pcICost) ?? 0}
        tone="utilization"
        note={share(utilization, releases, "Utilization of CY Releases")}
      />
      {split > 0 && capitalShare !== undefined && (
        <div className={styles.split}>
          <h3 className={styles.groupTitle}>
            PC-I Analysis <small>Split of the PC-I cost</small>
          </h3>
          <div className={styles.splitBar} role="img" aria-label={`Capital ${fixed(capitalShare)}%, revenue ${fixed(100 - capitalShare)}%`}>
            <progress max={100} value={capitalShare} aria-hidden="true" />
          </div>
          <div className={styles.splitLegend}>
            <div data-part="capital">
              <span>Capital Cost {fixed(capitalShare)}%</span>
              <b>{money(capitalCost)}</b>
            </div>
            <div data-part="revenue">
              <span>Revenue Cost {fixed(100 - capitalShare)}%</span>
              <b>{money(revenueCost)}</b>
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
};

export default FinancialProgress;
