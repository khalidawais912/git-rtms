"use client";
import Loader from "@/components/Loader/Loader";
import { PCIV_ACTION } from "@/features/pciv";
import { ArrowRight, Ban, Calendar, CircleCheck, Clock, FileText, Send, Undo2 } from "lucide-react";
import { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { HistoryStepProps, ProformaHistoryViewProps } from "../types";
import { actionLabel, actionTone, count, formatDate, formatTime, historySummary, oldestFirst, statusText } from "../utils";
import styles from "./Proformas.module.css";

const ACTION_ICON: Record<number, ReactNode> = {
  [PCIV_ACTION.SUBMIT]: <Send size={16} />,
  [PCIV_ACTION.REFER_BACK]: <Undo2 size={16} />,
  [PCIV_ACTION.APPROVE]: <CircleCheck size={16} />,
  [PCIV_ACTION.FORWARD]: <ArrowRight size={16} />,
  [PCIV_ACTION.COMPLETE]: <CircleCheck size={16} />,
  [PCIV_ACTION.SEND_TO_EVALUATION]: <Send size={16} />,
  [PCIV_ACTION.CANCEL]: <Ban size={16} />,
};

const HistoryStep = ({ step, index, userName, onPdf }: HistoryStepProps) => (
  <li>
    <span className={styles.stepNo}>{index + 1}</span>
    <article className={styles.stepCard}>
      <div className={styles.stepHead}>
        <span className={styles.badge} data-tone={actionTone(step.action)}>
          {step.action !== null && ACTION_ICON[step.action]}
          {actionLabel(step.action)}
        </span>
        {step.actor_role && <span>by {step.actor_role}</span>}
        <span className={styles.stepDate}>
          <Calendar size={18} />
          <b>{formatDate(step.mark_date)}</b>
          {formatTime(step.mark_date)}
        </span>
      </div>
      <div className={styles.route}>
        <span>
          From: <b>{userName(step.mark_From) ?? "–"}</b>
        </span>
        <ArrowRight size={18} aria-hidden="true" />
        <span>
          To: <b>{userName(step.mark_to) ?? "–"}</b>
        </span>
        {step.pciv_pdf_path && (
          <button type="button" className={styles.btn} onClick={() => onPdf(step.pciv_pdf_path!)}>
            <FileText size={17} /> View PDF
          </button>
        )}
      </div>
      <div className={styles.stepComment}>
        <div className={styles.label}>Comments</div>
        {step.remarks ? <ReactMarkdown>{step.remarks}</ReactMarkdown> : <span className={styles.muted}>–</span>}
      </div>
    </article>
  </li>
);

const ProformaHistoryView = ({ row, view, history, userId, userName, onPdf }: ProformaHistoryViewProps) => {
  const status = view?.statusName || statusText(row);
  const holder = view?.withUser ?? "";
  const steps = oldestFirst(history ?? []);
  const summary = historySummary(row, steps);
  const responded = steps.some((h) => h.mark_From === userId);

  return (
    <div className={styles.historyView}>
      <div className={styles.current}>
        <div className={styles.currentTop}>
          <span className={styles.currentTag}>{holder ? "Currently with" : "Status"}</span>
          <b>{holder || status}</b>
        </div>
        <p>{summary}</p>
      </div>

      <section className={styles.block}>
        <h3 className={styles.blockTitle}>
          <FileText size={20} /> Project details
        </h3>
        <dl className={styles.details}>
          <div>
            <dt>Project</dt>
            <dd>
              (Gs. No- {row.gsNo || "–"}) {row.projectName}
            </dd>
          </div>
          <div>
            <dt>Name</dt>
            <dd>{row.intiallyUser || "–"}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <span className={styles.statusChip}>{status}</span>
              {holder && <span>With: {holder}</span>}
            </dd>
          </div>
          {responded && (
            <div>
              <dt>Response</dt>
              <dd>Response Submitted</dd>
            </div>
          )}
        </dl>
      </section>

      <section className={styles.block}>
        <h3 className={styles.blockTitle}>
          <Clock size={20} /> Report History List {history && <small>· {count(steps.length, "step")}</small>}
        </h3>
        {!history ? (
          <Loader />
        ) : steps.length === 0 ? (
          <p className={styles.muted}>No history yet.</p>
        ) : (
          <ol className={styles.timeline}>
            {steps.map((step, i) => (
              <HistoryStep key={step.id} step={step} index={i} userName={userName} onPdf={onPdf} />
            ))}
          </ol>
        )}
      </section>
    </div>
  );
};

export default ProformaHistoryView;
