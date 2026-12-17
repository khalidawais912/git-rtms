import ToneIcon from "@/features/live-streaming/components/ToneIcon";
import { LIVE_SECTIONS } from "@/features/live-streaming/constants";
import { Gauge } from "lucide-react";
import { IndexRowProps, ProjectViewProps } from "../types";
import Panel from "./Panel";
import styles from "./ProjectLiveView.module.css";

const IndexRow = ({ rule, name, value, okText, badText }: IndexRowProps) => {
  const ok = value !== undefined && value >= 1;
  return (
    <div className={styles.index} data-ok={value === undefined ? undefined : ok}>
      <div>
        <small>{rule}</small>
        <b>
          {name}= {value === undefined ? "–" : value.toFixed(2)}
        </b>
      </div>
      {value !== undefined && <span className={styles.indexState}>{ok ? okText : badText}</span>}
    </div>
  );
};

const MriStatus = ({ project }: ProjectViewProps) => {
  const section = LIVE_SECTIONS.find((s) => s.tone === project.tone);
  return (
    <Panel icon={<Gauge size={18} />} title="MRI Status">
      <div className={styles.mri} data-tone={project.tone}>
        <p className={styles.score} title={section?.range}>
          <b>{project.score === undefined ? "–" : Math.round(project.score)}</b>
          <span>/ 100</span>
        </p>
        {project.tone && (
          <span className={styles.toneChip}>
            <ToneIcon tone={project.tone} size={15} />
            {section?.title}
          </span>
        )}
      </div>
      <div className={styles.indexes}>
        <IndexRow rule="Time Overrun SPI < 1" name="SPI" value={project.spi} okText="On Schedule" badText="Time Overrun" />
        <IndexRow rule="No Cost Overrun CPI > 1" name="CPI" value={project.cpi} okText="Ahead" badText="Cost Overrun" />
      </div>
    </Panel>
  );
};

export default MriStatus;
