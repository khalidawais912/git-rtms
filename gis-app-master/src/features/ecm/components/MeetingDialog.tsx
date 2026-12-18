"use client";
import { formatCost } from "@/features/live-streaming/utils";
import { CircleCheck, Pencil, Plus, Search, Upload, X } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ECM_KIND, ECM_STATUS_LABEL, ECM_STATUSES } from "../constants";
import { EcmDialogMode, EcmKind, EcmStatus } from "../enums";
import { getEcmWaitingProjects, saveEcmMeeting } from "../services";
import { EcmMeetingDialogProps, EcmProject } from "../types";
import styles from "./Ecm.module.css";
import StatusPill from "./StatusPill";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const MeetingDialog = ({ kind, mode, meeting, withProjects, onClose, onSaved }: EcmMeetingDialogProps) => {
  const k = ECM_KIND[kind];
  const editing = mode === EcmDialogMode.Edit && !!meeting;
  const [name, setName] = useState(meeting?.name ?? "");
  const [number, setNumber] = useState(meeting?.number ?? "");
  const [date, setDate] = useState(meeting?.date?.slice(0, 10) ?? "");
  const [status, setStatus] = useState(meeting?.status ?? EcmStatus.InProgress);
  const [remarks, setRemarks] = useState("");
  const [minutes, setMinutes] = useState<File>();
  const [projects, setProjects] = useState<EcmProject[]>();
  const [picked, setPicked] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!withProjects) return;
    getEcmWaitingProjects(kind).then(setProjects);
  }, [kind, withProjects]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const shown = useMemo(() => {
    const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return (projects ?? []).filter((p) =>
      words.every((w) => [p.name, p.gsNo, p.department].join(" ").toLowerCase().includes(w)),
    );
  }, [projects, search]);

  const errors = {
    name: !name.trim() ? `Enter the ${k.word} name.` : "",
    number: !number.trim() ? `Enter the ${k.word} number.` : "",
    date: !date ? `Choose the ${k.word} date.` : "",
    minutes: status === EcmStatus.Cleared && !minutes ? `Upload the Minutes of Meeting to mark the ${k.word} Cleared.` : "",
  };
  const invalid = Object.values(errors).some(Boolean);
  const allPicked = shown.length > 0 && shown.every((p) => picked.includes(p.id));

  const toggle = (id: number) => setPicked((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));
  const toggleAll = () =>
    setPicked((now) => (allPicked ? now.filter((id) => !shown.some((p) => p.id === id)) : Array.from(new Set([...now, ...shown.map((p) => p.id)]))));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (invalid) return;
    setBusy(true);
    try {
      await saveEcmMeeting(kind, { name, number, date, status, remarks, projectIds: picked, minutes }, meeting?.id);
      toast.success(`${k.word} saved`);
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const title = editing ? `Edit ${k.word}` : `Create ${k.word}`;
  const footNote = editing
    ? `${plural((meeting?.projects ?? 0) + picked.length, "project")} in this ${k.word}`
    : picked.length
      ? `${plural(picked.length, "project")} selected`
      : "No project selected yet";

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <form className={styles.dialog} role="dialog" aria-modal="true" aria-label={title} onSubmit={submit} noValidate>
        <div className={styles.dialogHead}>
          <span className={styles.pageIcon} aria-hidden="true">
            {editing ? <Pencil size={22} /> : <Plus size={24} />}
          </span>
          <div>
            <h2>{title}</h2>
            <p>{editing ? `${meeting?.name} · ${meeting?.number}` : `Enter the ${k.word} details${withProjects ? ", then tick its projects." : "."}`}</p>
          </div>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className={styles.dialogBody}>
          <section className={styles.section}>
            <h3 className={styles.step}>
              <i>1</i> Details
            </h3>
            <div className={styles.fields}>
              <label className={`${styles.field} ${styles.full}`}>
                <span>
                  {k.word} name <abbr title="required">*</abbr>
                </span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder={k.namePlaceholder} />
                {tried && errors.name && <span className={styles.fieldError}>{errors.name}</span>}
              </label>
              <label className={styles.field}>
                <span>
                  {k.word} number <abbr title="required">*</abbr>
                </span>
                <input value={number} onChange={(e) => setNumber(e.target.value)} placeholder={k.numberPlaceholder} />
                {tried && errors.number && <span className={styles.fieldError}>{errors.number}</span>}
              </label>
              <label className={styles.field}>
                <span>
                  {k.word} date <abbr title="required">*</abbr>
                </span>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                {tried && errors.date && <span className={styles.fieldError}>{errors.date}</span>}
              </label>

              {editing ? (
                <div className={`${styles.field} ${styles.full} ${styles.statusBox}`} role="group" aria-label={`${k.word} status`}>
                  <span>
                    {k.word} status <abbr title="required">*</abbr>
                  </span>
                  <div className={styles.radios}>
                    {ECM_STATUSES.map((s) => (
                      <label key={s} className={styles.radio} data-status={s}>
                        <input type="radio" name="status" checked={status === s} onChange={() => setStatus(s)} />
                        {ECM_STATUS_LABEL[s]}
                      </label>
                    ))}
                  </div>
                  <span>Minutes of Meeting (MoM)</span>
                  <p className={styles.hint}>Required to mark the {k.word} Cleared.</p>
                  <label className={styles.upload}>
                    <Upload size={20} />
                    {minutes ? minutes.name : "Upload Minutes of Meeting (MoM)"}
                    <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(e) => setMinutes(e.target.files?.[0])} />
                  </label>
                  {tried && errors.minutes && <span className={styles.fieldError}>{errors.minutes}</span>}
                  <span>Remarks</span>
                  <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Why the status changed, or what happens next"
                  />
                </div>
              ) : (
                <div className={`${styles.field} ${styles.full}`}>
                  <span>Status</span>
                  <div className={styles.fixedStatus}>
                    <StatusPill status={EcmStatus.InProgress} />A new {k.word} always starts In Progress.
                  </div>
                </div>
              )}
            </div>
          </section>

          {withProjects && (
            <section className={styles.section}>
              <h3 className={styles.step}>
                <i>2</i> Projects <small>Optional: you can add more later with Edit</small>
              </h3>
              <p className={styles.hint}>
                Tick the projects to place before this {k.word}. {k.waitingHint}
              </p>
              <div className={styles.picker}>
                <div className={styles.pickerHead}>
                  <b>{picked.length ? `${plural(picked.length, "project")} selected` : "No project selected"}</b>
                  <label className={styles.search}>
                    <Search size={18} />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search project, GS No. or department"
                      aria-label="Search the projects"
                    />
                  </label>
                </div>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>
                          <input type="checkbox" checked={allPicked} onChange={toggleAll} aria-label="Select all projects" />
                        </th>
                        <th>Sr #</th>
                        <th>Project Name</th>
                        <th>GS No.</th>
                        <th>Department</th>
                        <th>Cost (Rs M)</th>
                        <th>SNE</th>
                        <th>Type</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!projects || shown.length === 0 ? (
                        <tr className={styles.emptyRow}>
                          <td colSpan={9}>
                            <b>No project is waiting for {kind === EcmKind.Pre ? "a" : "an"} {k.word}</b>
                            {k.waitingHint}
                          </td>
                        </tr>
                      ) : (
                        shown.map((p, i) => (
                          <tr key={p.id}>
                            <td>
                              <input type="checkbox" checked={picked.includes(p.id)} onChange={() => toggle(p.id)} aria-label={`Select ${p.name}`} />
                            </td>
                            <td>{i + 1}</td>
                            <td>
                              <b>{p.name}</b>
                            </td>
                            <td>
                              <span className={styles.number}>{p.gsNo}</span>
                            </td>
                            <td>{p.department}</td>
                            <td>{formatCost(p.cost)}</td>
                            <td>{p.sne === undefined ? "–" : <span className={styles.yes}>{p.sne ? "Yes" : "No"}</span>}</td>
                            <td>{p.type}</td>
                            <td>{p.added ? "Added" : "Not added"}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}
        </div>

        <div className={styles.dialogFoot}>
          <span>{withProjects || editing ? footNote : ""}</span>
          <button type="button" className={styles.btn} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={busy}>
            <CircleCheck size={18} /> {busy ? "Please wait…" : editing ? "Save changes" : title}
          </button>
        </div>
      </form>
    </>
  );
};

export default MeetingDialog;
