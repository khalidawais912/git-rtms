import { formatCost } from "@/features/live-streaming/utils";
import { ChartColumn } from "lucide-react";
import { ProjectViewProps } from "../types";
import { fixed, ratio } from "../utils";
import Meter from "./Meter";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const money = (v?: number) => (
  <>
    {formatCost(v)} {v !== undefined && <small>Rs M</small>}
  </>
);

const FinancialProgress = ({ project }: ProjectViewProps) => {
  const { pcICost, allocation, releases, utilization, capitalCost, revenueCost } = project;
  const split = (capitalCost ?? 0) + (revenueCost ?? 0);
  const capitalShare = ratio(capitalCost ?? 0, split);

  return (
    <Panel icon={<ChartColumn size={22} />} title="Financial Progress" subtitle="Rs million · bars on the PC-I cost scale">
      <Meter label="PC-I cost" value={money(pcICost)} percent={pcICost ? 100 : 0} tone="cost" />
      <Meter
        label="Allocation"
        value={money(allocation)}
        percent={ratio(allocation, pcICost) ?? 0}
        tone="allocation"
        note={ratio(allocation, pcICost) !== undefined && <><b>{fixed(ratio(allocation, pcICost))}%</b> of the PC-I cost</>}
      />
      <Meter
        label="Releases"
        value={money(releases)}
        percent={ratio(releases, pcICost) ?? 0}
        tone="releases"
        note={ratio(releases, allocation) !== undefined && <><b>{fixed(ratio(releases, allocation))}%</b> of this year&apos;s allocation</>}
      />
      <Meter
        label="Utilization"
        value={money(utilization)}
        percent={ratio(utilization, pcICost) ?? 0}
        tone="utilization"
        note={ratio(utilization, releases) !== undefined && <><b>{fixed(ratio(utilization, releases))}%</b> of this year&apos;s releases</>}
      />
      {split > 0 && capitalShare !== undefined && (
        <div className={styles.split}>
          <h3 className={styles.subhead}>
            PC-I Analysis <small>Split of the PC-I cost</small>
          </h3>
          <div className={styles.splitBar} role="img" aria-label={`Capital ${fixed(capitalShare)}%, revenue ${fixed(100 - capitalShare)}%`}>
            <progress max={100} value={capitalShare} aria-hidden="true" />
          </div>
          <div className={styles.splitLegend}>
            <div data-part="capital">
              <span>Capital {fixed(capitalShare)}%</span>
              <b>{money(capitalCost)}</b>
            </div>
            <div data-part="revenue">
              <span>Revenue {fixed(100 - capitalShare)}%</span>
              <b>{money(revenueCost)}</b>
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
};

export default FinancialProgress;
