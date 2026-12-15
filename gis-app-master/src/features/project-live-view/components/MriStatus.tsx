import ToneIcon from "@/features/live-streaming/components/ToneIcon";
import { LIVE_SECTIONS } from "@/features/live-streaming/constants";
import { CircleAlert, CircleCheck, Gauge as GaugeIcon } from "lucide-react";
import { IndexCardProps, ProjectViewProps } from "../types";
import { fixed } from "../utils";
import Gauge from "./Gauge";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const Index = ({ title, value, okText, badText, hint }: IndexCardProps) => {
  const ok = value !== undefined && value >= 1;
  return (
    <div className={styles.index} data-ok={value === undefined ? undefined : ok}>
      <span className={styles.indexTitle}>{title}</span>
      <b>{fixed(value, 2)}</b>
      {value !== undefined && (
        <span className={styles.indexState}>
          {ok ? <CircleCheck size={18} aria-hidden="true" /> : <CircleAlert size={18} aria-hidden="true" />}
          {ok ? okText : badText}
        </span>
      )}
      <small>{hint}</small>
    </div>
  );
};

const MriStatus = ({ project }: ProjectViewProps) => {
  const section = LIVE_SECTIONS.find((s) => s.tone === project.tone);
  return (
    <Panel icon={<GaugeIcon size={22} />} title="MRI Status" subtitle="Monitoring report score out of 100">
      {project.score !== undefined && project.tone ? (
        <div className={styles.mri} data-tone={project.tone}>
          <Gauge score={project.score} tone={project.tone} />
          <span className={styles.toneChip}>
            <ToneIcon tone={project.tone} size={18} />
            {section?.title}
          </span>
          <p className={styles.muted}>{section?.range}</p>
        </div>
      ) : (
        <p className={styles.empty}>No MRI score for this visit yet.</p>
      )}
      <h3 className={styles.subhead}>Earned Value Analysis</h3>
      <div className={styles.indexes}>
        <Index title="SPI · Schedule" value={project.spi} okText="On schedule" badText="Behind schedule" hint="Below 1 = behind schedule" />
        <Index title="CPI · Cost" value={project.cpi} okText="No cost overrun" badText="Cost overrun" hint="Above 1 = within cost" />
      </div>
    </Panel>
  );
};

export default MriStatus;
