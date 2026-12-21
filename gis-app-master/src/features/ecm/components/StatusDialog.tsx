"use client";
import { CircleCheck, RefreshCw } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { ECM_KIND, ECM_STATUS_LABEL } from "../constants";
import { EcmStatus } from "../enums";
import { changeEcmStatus, ecmErrorText } from "../services";
import { EcmStatusDialogProps, EcmStatusInput } from "../types";
import styles from "./Ecm.module.css";
import Modal from "./Modal";

type Target = EcmStatusInput["status"];

const StatusDialog = ({ kind, meeting, onClose, onSaved }: EcmStatusDialogProps) => {
  const k = ECM_KIND[kind];
  const options: { status: Target; enabled: boolean; why?: string }[] = [
    { status: EcmStatus.Rescheduled, enabled: meeting.canChangeStatus },
    {
      status: EcmStatus.Cancelled,
      enabled: meeting.canChangeStatus && meeting.hasMom,
      why: meeting.hasMom ? undefined : "Upload the MoM first.",
    },
    {
      status: EcmStatus.Cleared,
      enabled: meeting.canMarkCleared,
      why: meeting.canMarkCleared ? undefined : meeting.hasMom ? "Every project must be marked first." : "Upload the MoM and mark every project first.",
    },
  ];
  const [status, setStatus] = useState<Target | undefined>(options.find((o) => o.enabled)?.status);
  const [nextDate, setNextDate] = useState("");
  const [reason, setReason] = useState("");
  const [remarks, setRemarks] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const reschedule = status === EcmStatus.Rescheduled;
  const errors = {
    status: !status ? "Choose the new status." : "",
    nextDate: reschedule && !nextDate ? "Choose the next date." : "",
    reason: reschedule && !reason.trim() ? "Write why it is rescheduled." : "",
    remarks: !reschedule && status && !remarks.trim() ? "Remarks are required." : "",
  };

  const submit = async () => {
    setTried(true);
    setError("");
    if (!status || Object.values(errors).some(Boolean)) return;
    setBusy(true);
    try {
      await changeEcmStatus(kind, meeting.id, reschedule ? { status, nextDate, rescheduleReason: reason } : { status, remarks });
      toast.success(`${k.word} is ${ECM_STATUS_LABEL[status]}`);
      onSaved();
    } catch (err) {
      setError(ecmErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={`Change ${k.word} status`}
      subtitle={`${meeting.name} · ${meeting.number}`}
      icon={<RefreshCw size={22} />}
      wide={false}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <span />
          <button type="button" className={styles.btn} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={busy || !status}>
            <CircleCheck size={18} /> {busy ? "Please wait…" : "Save status"}
          </button>
        </>
      }
    >
      {error && (
        <p className={styles.alert} role="alert">
          {error}
        </p>
      )}
      <div className={styles.radios} role="radiogroup" aria-label="New status">
        {options.map((o) => (
          <label key={o.status} className={styles.radio} data-status={o.status} title={o.why}>
            <input type="radio" name="status" checked={status === o.status} disabled={!o.enabled} onChange={() => setStatus(o.status)} />
            {ECM_STATUS_LABEL[o.status]}
            {!o.enabled && o.why && <small className={styles.muted}>{o.why}</small>}
          </label>
        ))}
      </div>
      {tried && errors.status && <p className={styles.fieldError}>{errors.status}</p>}
      <div className={styles.fields}>
        {reschedule ? (
          <>
            <label className={`${styles.field} ${styles.full}`}>
              <span>
                Next date <abbr title="required">*</abbr>
              </span>
              <input type="date" value={nextDate} onChange={(e) => setNextDate(e.target.value)} />
              {tried && errors.nextDate && <span className={styles.fieldError}>{errors.nextDate}</span>}
            </label>
            <label className={`${styles.field} ${styles.full}`}>
              <span>
                Reschedule reason <abbr title="required">*</abbr>
              </span>
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} />
              {tried && errors.reason && <span className={styles.fieldError}>{errors.reason}</span>}
            </label>
          </>
        ) : (
          status && (
            <label className={`${styles.field} ${styles.full}`}>
              <span>
                Remarks <abbr title="required">*</abbr>
              </span>
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} />
              {tried && errors.remarks && <span className={styles.fieldError}>{errors.remarks}</span>}
            </label>
          )
        )}
      </div>
    </Modal>
  );
};

export default StatusDialog;
