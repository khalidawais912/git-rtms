import Loader from "@/components/Loader/Loader";
import { formatDateTime } from "@/features/proformas/utils";
import styles from "@/features/proformas/components/Proformas.module.css";
import { ArrowRight, Calendar, FileText } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { MethodologyHistoryProps } from "../types";

const MethodologyHistory = ({ steps, onPdf }: MethodologyHistoryProps) => (
  <div className={styles.history}>
    {!steps ? (
      <Loader />
    ) : steps.length === 0 ? (
      <p className={styles.muted}>No history yet.</p>
    ) : (
      steps.map((s) => (
        <article key={s.id} className={styles.step}>
          <div className={styles.stepTop}>
            <b>{s.from}</b>
            <ArrowRight size={16} aria-label="to" />
            <b>{s.to}</b>
            {s.pdfPath && (
              <button type="button" className={styles.btn} onClick={() => onPdf(s.pdfPath!)}>
                <FileText size={17} /> View PDF Report
              </button>
            )}
          </div>
          <dl className={styles.meta}>
            <div>
              <dt>
                <Calendar size={15} aria-hidden="true" /> Date:
              </dt>
              <dd>{formatDateTime(s.date)}</dd>
            </div>
            <div>
              <dt>Step:</dt>
              <dd>{s.action}</dd>
            </div>
          </dl>
          <div>
            <div className={styles.label}>Comments</div>
            <div className={styles.comment}>
              {s.remarks ? <ReactMarkdown>{s.remarks}</ReactMarkdown> : <span className={styles.muted}>–</span>}
            </div>
          </div>
        </article>
      ))
    )}
  </div>
);

export default MethodologyHistory;
