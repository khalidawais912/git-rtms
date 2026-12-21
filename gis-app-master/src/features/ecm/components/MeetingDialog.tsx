"use client";
import { formatCost } from "@/features/live-streaming/utils";
import { CircleCheck, Lock, Pencil, Plus, Search, Upload } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ECM_KIND, ECM_MAX_FILE_MB, MOM_ACCEPT } from "../constants";
import { EcmDecision, EcmDialogMode, EcmKind, EcmStatus } from "../enums";
import { createEcmMeeting, ecmErrorText, getEcmEligible, updateEcmMeeting } from "../services";
import { EcmMeetingDialogProps, EcmProject } from "../types";
import { fileTooBig, plural } from "../utils";
import styles from "./Ecm.module.css";
import Modal from "./Modal";
import StatusPill from "./StatusPill";

const MeetingDialog = ({ kind, mode, meeting, withProjects, onClose, onSaved }: EcmMeetingDialogProps) => {
  const k = ECM_KIND[kind];
  const pre = kind === EcmKind.Pre;
  const editing = mode === EcmDialogMode.Edit && !!meeting;
  const current = useMemo(() => meeting?.projectRows ?? [], [meeting]);
  const locked = useMemo(() => new Set(current.filter((p) => p.decision !== EcmDecision.Pending).map((p) => p.pcivId)), [current]);
  const [name, setName] = useState(meeting?.name ?? "");
  const [number, setNumber] = useState(meeting?.number ?? "");
  const [date, setDate] = useState(meeting?.date?.slice(0, 10) ?? "");
  const [remarks, setRemarks] = useState(meeting?.remarks ?? "");
  const [minutes, setMinutes] = useState<File>();
  const [projects, setProjects] = useState<EcmProject[]>();
  const [loadError, setLoadError] = useState("");
  const [picked, setPicked] = useState<number[]>(() => current.map((p) => p.pcivId));
  const [search, setSearch] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!withProjects) return;
    let live = true;
    getEcmEligible(kind, editing ? meeting?.id : undefined)
      .then((list) => {
        if (!live) return;
        const known = new Set(list.map((p) => p.id));
        const extra = current
          .filter((p) => !known.has(p.pcivId))
          .map((p) => ({ id: p.pcivId, name: p.name, gsNo: p.gsNo, department: p.department, cost: p.cost, sneLabel: p.sneLabel, type: p.type, added: true }));
        setProjects([...extra, ...list]);
        if (!pre) setPicked((now) => Array.from(new Set([...now, ...list.filter((p) => p.added).map((p) => p.id)])));
      })
      .catch((err) => live && (setProjects([]), setLoadError(ecmErrorText(err))));
    return () => {
      live = false;
    };
  }, [kind, editing, meeting?.id, withProjects, current, pre]);

  const shown = useMemo(() => {
    const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return (projects ?? []).filter((p) => words.every((w) => [p.name, p.gsNo, p.department].join(" ").toLowerCase().includes(w)));
  }, [projects, search]);

  const needsProject = pre && withProjects;
  const errors = {
    name: !name.trim() ? `Enter the ${k.word} name.` : "",
    number: !number.trim() ? `Enter the ${k.word} number.` : "",
    date: !date ? `Choose the ${k.word} date.` : "",
    minutes:
      pre && !editing && !minutes
        ? "Upload the Minutes of Meeting (PDF or DOCX)."
        : fileTooBig(minutes, ECM_MAX_FILE_MB)
          ? `The file must be ${ECM_MAX_FILE_MB} MB or smaller.`
          : "",
    projects: needsProject && picked.length === 0 ? `Tick at least one project for the ${k.word}.` : "",
  };
  const invalid = Object.values(errors).some(Boolean);
  const free = shown.filter((p) => !locked.has(p.id));
  const allPicked = free.length > 0 && free.every((p) => picked.includes(p.id));

  const toggle = (id: number) => {
    if (locked.has(id)) return;
    setPicked((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));
  };
  const toggleAll = () =>
    setPicked((now) => (allPicked ? now.filter((id) => !free.some((p) => p.id === id)) : Array.from(new Set([...now, ...free.map((p) => p.id)]))));

  const submit = async () => {
    setTried(true);
    setError("");
    if (invalid) return;
    setBusy(true);
    const input = { name, number, date, remarks, projectIds: picked, minutes };
    try {
      if (editing && meeting) await updateEcmMeeting(kind, meeting.id, input);
      else await createEcmMeeting(kind, input);
      toast.success(`${k.word} saved`);
      onSaved();
    } catch (err) {
      setError(ecmErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  const title = editing ? `Edit ${k.word}` : `Create ${k.word}`;

  return (
    <Modal
      title={title}
      subtitle={editing ? `${meeting?.name} · ${meeting?.number}` : `Enter the ${k.word} details${withProjects ? ", then tick its projects." : "."}`}
      icon={editing ? <Pencil size={22} /> : <Plus size={24} />}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <span>{withProjects ? (picked.length ? `${plural(picked.length, "project")} selected` : "No project selected yet") : ""}</span>
          <button type="button" className={styles.btn} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={busy}>
            <CircleCheck size={18} /> {busy ? "Please wait…" : editing ? "Save changes" : title}
          </button>
        </>
      }
    >
      {error && (
        <p className={styles.alert} role="alert">
          {error}
        </p>
      )}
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
          {!editing && (
            <>
              <div className={`${styles.field} ${styles.full}`}>
                <span>Status</span>
                <div className={styles.fixedStatus}>
                  <StatusPill status={EcmStatus.InProgress} />A new {k.word} always starts In Progress.
                </div>
              </div>
              <div className={`${styles.field} ${styles.full}`}>
                <span>
                  Minutes of Meeting (MoM) {pre ? <abbr title="required">*</abbr> : <small className={styles.muted}>Optional now, needed before Cancel or Clear</small>}
                </span>
                <label className={styles.upload}>
                  <Upload size={20} />
                  {minutes ? minutes.name : "Upload Minutes of Meeting (PDF or DOCX)"}
                  <input type="file" accept={MOM_ACCEPT} onChange={(e) => setMinutes(e.target.files?.[0])} aria-label="Minutes of Meeting" />
                </label>
                {tried && errors.minutes && <span className={styles.fieldError}>{errors.minutes}</span>}
              </div>
            </>
          )}
          <label className={`${styles.field} ${styles.full}`}>
            <span>Remarks</span>
            <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional" />
          </label>
        </div>
      </section>

      {withProjects && (
        <section className={styles.section}>
          <h3 className={styles.step}>
            <i>2</i> Projects {pre ? <abbr title="required">*</abbr> : <small>Optional: you can add more later with Edit</small>}
          </h3>
          <p className={styles.hint}>
            Tick the projects to place before this {k.word}. {k.waitingHint}
            {locked.size > 0 && " A project whose decision is saved cannot be removed."}
          </p>
          {tried && errors.projects && <p className={styles.fieldError}>{errors.projects}</p>}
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
                  {!projects ? (
                    <tr className={styles.emptyRow}>
                      <td colSpan={9}>Loading the projects…</td>
                    </tr>
                  ) : shown.length === 0 ? (
                    <tr className={styles.emptyRow}>
                      <td colSpan={9}>
                        <b>{loadError || `No project is waiting for ${pre ? "a" : "an"} ${k.word}`}</b>
                        {!loadError && k.waitingHint}
                      </td>
                    </tr>
                  ) : (
                    shown.map((p, i) => (
                      <tr key={p.id}>
                        <td>
                          {locked.has(p.id) ? (
                            <Lock size={16} aria-label={`${p.name} has a saved decision`} />
                          ) : (
                            <input type="checkbox" checked={picked.includes(p.id)} onChange={() => toggle(p.id)} aria-label={`Select ${p.name}`} />
                          )}
                        </td>
                        <td>{i + 1}</td>
                        <td>
                          <b>{p.name}</b>
                        </td>
                        <td>{p.gsNo ? <span className={styles.number}>{p.gsNo}</span> : "–"}</td>
                        <td>{p.department ?? "–"}</td>
                        <td>{formatCost(p.cost)}</td>
                        <td>{p.sneLabel ? <span className={styles.yes}>{p.sneLabel}</span> : "–"}</td>
                        <td>{p.type ?? "–"}</td>
                        <td>{p.statusLabel ?? (picked.includes(p.id) ? "Added" : "Not added")}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </Modal>
  );
};

export default MeetingDialog;
