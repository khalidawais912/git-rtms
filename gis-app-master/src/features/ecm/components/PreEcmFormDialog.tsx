"use client";
import { CircleCheck, ClipboardList, RotateCcw, Trash2, Upload } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ECM_MAX_FILE_MB, EFOAS_FIELDS, FORM_ACCEPT, FORM_STEPS } from "../constants";
import { PreEcmFormSlot, PreEcmFormStep } from "../enums";
import { ecmErrorText, getPreEcmForm, removePreEcmFormFile, savePreEcmFormDates, setPreEcmFormReady, uploadPreEcmFormFile } from "../services";
import { PreEcmForm, PreEcmFormDates, PreEcmFormDialogProps, PreEcmFormItem } from "../types";
import { fileTooBig, todayIso } from "../utils";
import styles from "./Ecm.module.css";
import FormFileCard from "./FormFileCard";
import Modal from "./Modal";

const datesOf = (form: PreEcmForm): PreEcmFormDates => ({
  efoas: { ...form.efoas },
  letters: Object.fromEntries(form.letters.map((l) => [l.slot, l.date ?? ""])),
});

const sameDates = (a: PreEcmFormDates, b: PreEcmFormDates) => JSON.stringify(a) === JSON.stringify(b);

const PreEcmFormDialog = ({ meetingId, project, onClose, onChanged }: PreEcmFormDialogProps) => {
  const [form, setForm] = useState<PreEcmForm>();
  const [dates, setDates] = useState<PreEcmFormDates>({ efoas: {}, letters: {} });
  const [step, setStep] = useState(PreEcmFormStep.Efoas);
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState("");
  const today = todayIso();

  const apply = useCallback((next: PreEcmForm, resetDates: boolean) => {
    setForm(next);
    if (resetDates) setDates(datesOf(next));
  }, []);

  useEffect(() => {
    let live = true;
    getPreEcmForm(meetingId, project.pcivId)
      .then((f) => live && apply(f, true))
      .catch((err) => live && setError(ecmErrorText(err)));
    return () => {
      live = false;
    };
  }, [meetingId, project.pcivId, apply]);

  const editable = !!form?.canEdit;
  const dirty = !!form && !sameDates(dates, datesOf(form));

  const run = async (key: string, call: () => Promise<PreEcmForm>, resetDates: boolean, done?: string) => {
    setBusy(key);
    setError("");
    try {
      apply(await call(), resetDates);
      onChanged();
      if (done) toast.success(done);
      return true;
    } catch (err) {
      setError(ecmErrorText(err));
      return false;
    } finally {
      setBusy(undefined);
    }
  };

  const saveDates = () => (dirty ? run("dates", () => savePreEcmFormDates(meetingId, project.pcivId, dates), true, "Dates saved") : Promise.resolve(true));

  const goTo = async (next: PreEcmFormStep) => {
    if (editable && !(await saveDates())) return;
    setStep(next);
  };

  const upload = (slot: PreEcmFormSlot, file?: File) => {
    if (!file) return;
    if (fileTooBig(file, ECM_MAX_FILE_MB)) return setError(`The file must be ${ECM_MAX_FILE_MB} MB or smaller.`);
    run(`file${slot}`, () => uploadPreEcmFormFile(meetingId, project.pcivId, slot, file), false, "File uploaded");
  };

  const remove = (slot: PreEcmFormSlot) => run(`file${slot}`, () => removePreEcmFormFile(meetingId, project.pcivId, slot), false, "File removed");

  const markReady = async (ready: boolean) => {
    if (ready && !(await saveDates())) return;
    run("ready", () => setPreEcmFormReady(meetingId, project.pcivId, ready), false, ready ? "Marked Ready for Pre ECM" : "Form re-opened");
  };

  const setLetterDate = (slot: PreEcmFormSlot, value: string) => setDates((d) => ({ ...d, letters: { ...d.letters, [slot]: value } }));

  const fileBox = (item: PreEcmFormItem) => (
    <div className={styles.formFile}>
      <FormFileCard title={item.label} file={item.file} />
      {editable && (
        <div className={styles.formFileActions}>
          <label className={`${styles.btn} ${styles.btnSoft}`} data-disabled={!!busy}>
            <Upload size={16} /> {busy === `file${item.slot}` ? "Uploading…" : item.file ? "Replace" : "Upload"}
            <input
              type="file"
              hidden
              accept={FORM_ACCEPT}
              disabled={!!busy}
              aria-label={`Upload ${item.label}`}
              onChange={(e) => {
                upload(item.slot, e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          {item.file && (
            <button type="button" className={styles.btn} disabled={!!busy} onClick={() => remove(item.slot)} aria-label={`Remove ${item.label}`}>
              <Trash2 size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );

  const last = step === PreEcmFormStep.Documents;
  const footer = form && (
    <>
      <span>
        {form.ready ? "Ready for Pre ECM" : `${form.missing} of ${form.total} fields missing`}
        {dirty && <small className={styles.formDirty}> · unsaved dates</small>}
      </span>
      {step > PreEcmFormStep.Efoas && (
        <button type="button" className={styles.btn} disabled={!!busy} onClick={() => goTo(step - 1)}>
          Back
        </button>
      )}
      {!last && (
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} disabled={!!busy} onClick={() => goTo(step + 1)}>
          {busy === "dates" ? "Saving…" : "Next"}
        </button>
      )}
      {last && editable && form.ready && (
        <button type="button" className={styles.btn} disabled={!!busy} onClick={() => markReady(false)}>
          <RotateCcw size={16} /> Re-open form
        </button>
      )}
      {last && editable && !form.ready && (
        <button
          type="button"
          className={`${styles.btn} ${styles.btnPrimary}`}
          disabled={!!busy || (!form.canMarkReady && !dirty)}
          title={form.canMarkReady ? undefined : "Fill all 15 fields first"}
          onClick={() => markReady(true)}
        >
          <CircleCheck size={16} /> {busy === "ready" ? "Saving…" : "Ready for Pre ECM"}
        </button>
      )}
      {last && !editable && (
        <button type="button" className={styles.btn} onClick={onClose}>
          Close
        </button>
      )}
    </>
  );

  return (
    <Modal title="Preparation of Pre ECM" subtitle={project.name} icon={<ClipboardList size={22} />} onClose={onClose} footer={footer}>
      {error && (
        <p className={styles.alert} role="alert">
          {error}
        </p>
      )}
      {!form ? (
        !error && <p className={styles.hint}>Loading the form…</p>
      ) : (
        <>
          {!editable && <p className={styles.note}>{form.ready ? "This form is Ready for Pre ECM and can only be viewed." : "You can only view this form."}</p>}
          <ol className={styles.formSteps}>
            {FORM_STEPS.map((s) => (
              <li key={s.step}>
                <button type="button" aria-current={s.step === step ? "step" : undefined} disabled={!!busy} onClick={() => goTo(s.step)}>
                  <i>{s.step}</i>
                  <span>
                    <b>{s.title}</b>
                    <small>{s.hint}</small>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          {step === PreEcmFormStep.Efoas && (
            <div className={styles.fields}>
              {EFOAS_FIELDS.map((f) => (
                <label key={f.key} className={styles.field}>
                  {f.label}
                  <input
                    type="date"
                    max={today}
                    value={dates.efoas[f.key] ?? ""}
                    disabled={!editable}
                    onChange={(e) => setDates((d) => ({ ...d, efoas: { ...d.efoas, [f.key]: e.target.value } }))}
                  />
                </label>
              ))}
            </div>
          )}

          {step === PreEcmFormStep.Letters &&
            form.letters.map((l) => (
              <div key={l.slot} className={styles.formRow}>
                <label className={styles.field}>
                  {l.label} date
                  <input
                    type="date"
                    max={today}
                    value={dates.letters[l.slot] ?? ""}
                    disabled={!editable}
                    onChange={(e) => setLetterDate(l.slot, e.target.value)}
                  />
                </label>
                {fileBox(l)}
              </div>
            ))}

          {step === PreEcmFormStep.Documents &&
            form.documents.map((d) => (
              <div key={d.slot} className={styles.formRow}>
                {fileBox(d)}
              </div>
            ))}
          <p className={styles.hint}>PDF, Word or image files up to {ECM_MAX_FILE_MB} MB. Dates cannot be in the future.</p>
        </>
      )}
    </Modal>
  );
};

export default PreEcmFormDialog;
