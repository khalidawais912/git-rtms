import { LIVE_TONE_TITLE } from "@/features/live-streaming/constants";
import { ProjectViewProps } from "../types";
import Card from "./Card";
import styles from "./ProjectLiveView.module.css";

const spiRule = (v?: number) =>
  v === undefined ? "SPI" : v > 1 ? "No Time Overrun SPI > 1" : v < 1 ? "Time Overrun SPI < 1" : "On Time SPI == 1";

const cpiRule = (v?: number) =>
  v === undefined ? "CPI" : v > 1 ? "No Cost Overrun CPI > 1" : v < 1 ? "Cost Overrun CPI < 1" : "On Cost CPI == 1";

const MriStatus = ({ project }: ProjectViewProps) => {
  const { spi, cpi } = project;
  return (
    <Card
      name="MRI Status and Earned Value Analysis"
      title="MRI Status"
      className={`${styles.fit} ${styles.mri}`}
      popupWidth="30rem"
      head={(big) => (
        <div className={styles.mriBox}>
          <h2 className={styles.center}>{big ? "MRI Status" : <button type="button">MRI Status</button>}</h2>
          <div className={styles.line}>
            <b>{project.score === undefined ? "–" : Math.round(project.score)}</b>
            {project.tone && (
              <span className={styles.pill} data-tone={project.tone}>
                {LIVE_TONE_TITLE[project.tone]}
              </span>
            )}
          </div>
        </div>
      )}
    >
      {() => (
        <div className={styles.mriBox}>
          <h2 className={styles.center}>Earned Value Analysis</h2>
          <p>{spiRule(spi)}</p>
          <div className={styles.line}>
            <b>SPI= {spi ?? "–"}</b>
            {spi !== undefined && (
              <span className={styles.pill} data-state={spi >= 0.9 ? "on" : "no"}>
                {spi >= 0.9 ? "On Schedule" : "Behind Schedule"}
              </span>
            )}
          </div>
          <p>{cpiRule(cpi)}</p>
          <div className={styles.line}>
            <b>CPI= {cpi ?? "–"}</b>
            {cpi !== undefined && (
              <span className={styles.pill} data-state={cpi >= 1 ? "ahead" : "no"}>
                {cpi >= 1 ? "Ahead" : "Over Budget"}
              </span>
            )}
          </div>
        </div>
      )}
    </Card>
  );
};

export default MriStatus;
