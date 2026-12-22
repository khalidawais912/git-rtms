"use client";
import { formatDay } from "@/features/live-streaming/utils";
import { useEffect, useState } from "react";
import { ecmErrorText, getPreEcmForm } from "../services";
import { PreEcmDocumentsProps, PreEcmForm, PreEcmFormItem } from "../types";
import styles from "./Ecm.module.css";
import FormFileCard from "./FormFileCard";

const Section = ({ title, items }: { title: string; items: PreEcmFormItem[] }) => (
  <div className={styles.docSection}>
    <h5>
      {title}
      <span>{items.filter((i) => i.file).length}</span>
    </h5>
    <div className={styles.docGrid}>
      {items.map((i) => (
        <div key={i.slot}>
          <FormFileCard title={i.label} file={i.file} />
          {i.date !== undefined && <small className={styles.docDate}>Letter date: {formatDay(i.date)}</small>}
        </div>
      ))}
    </div>
  </div>
);

const PreEcmDocuments = ({ meetingId, pcivId }: PreEcmDocumentsProps) => {
  const [form, setForm] = useState<PreEcmForm>();
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    getPreEcmForm(meetingId, pcivId)
      .then((f) => live && setForm(f))
      .catch((err) => live && setError(ecmErrorText(err)));
    return () => {
      live = false;
    };
  }, [meetingId, pcivId]);

  if (error) return <p className={styles.alert}>{error}</p>;
  if (!form) return <p className={styles.hint}>Loading the documents…</p>;
  return (
    <section className={styles.docs} aria-label="Uploaded documents">
      <dl className={styles.facts}>
        <div>
          <dt>eFOAS submission</dt>
          <dd>{formatDay(form.efoas.submission)}</dd>
        </div>
        <div>
          <dt>eFOAS approval</dt>
          <dd>{formatDay(form.efoas.approval)}</dd>
        </div>
        <div>
          <dt>eFOAS issuance</dt>
          <dd>{formatDay(form.efoas.issuance)}</dd>
        </div>
        <div>
          <dt>Form</dt>
          <dd>{form.ready ? "Ready for Pre ECM" : `${form.missing} of ${form.total} fields missing`}</dd>
        </div>
      </dl>
      <Section title="Letters" items={form.letters} />
      <Section title="Presentation and working paper" items={form.documents} />
    </section>
  );
};

export default PreEcmDocuments;
