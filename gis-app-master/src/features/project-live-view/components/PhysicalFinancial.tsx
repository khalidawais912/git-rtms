import { Scale } from "lucide-react";
import { ProjectViewProps } from "../types";
import { fixed } from "../utils";
import Meter from "./Meter";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const gapText = (gap: number, ahead: string, behind: string) =>
  Math.abs(gap) < 0.05 ? "on par with" : gap > 0 ? ahead : behind;

const PhysicalFinancial = ({ project }: ProjectViewProps) => {
  const { achievedPhysical: achieved, plannedPhysical: planned, financialProgress: financial } = project;
  const vsPlan = achieved !== undefined && planned !== undefined ? achieved - planned : undefined;
  const vsFinance = achieved !== undefined && financial !== undefined ? achieved - financial : undefined;

  return (
    <Panel icon={<Scale size={22} />} title="Physical & Financial Progress" subtitle="Against the plan and the PC-I cost">
      <Meter
        label="Physical progress"
        value={`${fixed(achieved)}%`}
        percent={achieved ?? 0}
        tone="achieved"
        note={
          <span className={styles.splitNote}>
            <span>Achieved {fixed(achieved)}%</span>
            <span>Planned {fixed(planned)}%</span>
          </span>
        }
      />
      {vsPlan !== undefined && (
        <p className={styles.callout} data-good={vsPlan >= 0}>
          <b>{fixed(Math.abs(vsPlan))} points</b> {gapText(vsPlan, "ahead of", "behind")} the planned progress
        </p>
      )}
      <Meter label="Financial progress of the PC-I cost" value={`${fixed(financial)}%`} percent={financial ?? 0} tone="financial" />
      {vsFinance !== undefined && (
        <p className={styles.callout}>
          Physical progress is <b>{fixed(Math.abs(vsFinance))} points {gapText(vsFinance, "ahead of", "behind")}</b> financial progress
        </p>
      )}
    </Panel>
  );
};

export default PhysicalFinancial;
