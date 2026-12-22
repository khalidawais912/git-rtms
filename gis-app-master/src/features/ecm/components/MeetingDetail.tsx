"use client";
import { formatCost, formatDay } from "@/features/live-streaming/utils";
import { backendFileUrl } from "@/utils";
import { CalendarDays, ChevronDown, ClipboardList, FileText, Gavel, Pencil, RefreshCw, Upload } from "lucide-react";
import { Fragment, useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ECM_KIND, ECM_MAX_FILE_MB, MOM_ACCEPT } from "../constants";
import { EcmDecision, EcmDialogMode, EcmKind, EcmRole } from "../enums";
import { ecmErrorText, getEcmMeeting, uploadEcmMom } from "../services";
import { EcmMeetingDetail, EcmMeetingDetailProps, EcmMeetingProject } from "../types";
import { fileTooBig, plural } from "../utils";
import DecisionDialog from "./DecisionDialog";
import styles from "./Ecm.module.css";
import MeetingDialog from "./MeetingDialog";
import Modal from "./Modal";
import PreEcmDocuments from "./PreEcmDocuments";
import PreEcmFormDialog from "./PreEcmFormDialog";
import StatusDialog from "./StatusDialog";
import StatusPill, { DecisionPill } from "./StatusPill";

const FileLink = ({ path, label }: { path?: string; label: string }) =>
  path ? (
    <a className={styles.fileLink} href={backendFileUrl(path)} target="_blank" rel="noreferrer">
      <FileText size={15} /> {label}
    </a>
  ) : null;

const SneDetails = ({ project }: { project: EcmMeetingProject }) => (
  <>
    {project.decisionText && <span className={styles.sub}>DG decision: {project.decisionText}</span>}
    {project.isSneRequired !== undefined && project.decision === EcmDecision.Cleared && (
      <span className={styles.sub}>SNE: {project.isSneRequired ? project.sneTypeLabel ?? "Yes" : "No"}</span>
    )}
    {project.posts.length > 0 && (
      <table className={styles.sneTable}>
        <thead>
          <tr>
            <th>Post</th>
            <th>Demanded</th>
            <th>Recommended</th>
            <th>Monthly</th>
            <th>Yearly</th>
            <th>File</th>
          </tr>
        </thead>
        <tbody>
          {project.posts.map((p, i) => (
            <tr key={i}>
              <td>{p.postName}</td>
              <td>{p.demandedQuantity}</td>
              <td>{p.recommendedQuantity}</td>
              <td>{p.monthly.toLocaleString()}</td>
              <td>{p.yearly.toLocaleString()}</td>
              <td>
                <FileLink path={p.attachment} label="Open" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
    {project.costHeads.length > 0 && (
      <table className={styles.sneTable}>
        <thead>
          <tr>
            <th>Cost head</th>
            <th>Demanded (Rs M)</th>
            <th>Recommended (Rs M)</th>
            <th>Monthly</th>
            <th>Yearly</th>
            <th>File</th>
          </tr>
        </thead>
        <tbody>
          {project.costHeads.map((c, i) => (
            <tr key={i}>
              <td>{c.headName}</td>
              <td>{c.demandedCost}</td>
              <td>{c.recommendedCost}</td>
              <td>{c.monthly.toLocaleString()}</td>
              <td>{c.yearly.toLocaleString()}</td>
              <td>
                <FileLink path={c.attachment} label="Open" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </>
);

const FormBadge = ({ project }: { project: EcmMeetingProject }) =>
  project.form ? (
    <span className={styles.formBadge} data-ready={project.form.ready}>
      {project.form.ready ? "Ready" : `${project.form.missing} of ${project.form.total} missing`}
    </span>
  ) : (
    <>–</>
  );

const MeetingDetail = ({ kind, id, role, onClose, onChanged }: EcmMeetingDetailProps) => {
  const k = ECM_KIND[kind];
  const ecm = kind === EcmKind.Ecm;
  const [meeting, setMeeting] = useState<EcmMeetingDetail>();
  const [error, setError] = useState("");
  const [child, setChild] = useState<"edit" | "status" | EcmMeetingProject>();
  const [uploading, setUploading] = useState(false);
  const [formProject, setFormProject] = useState<EcmMeetingProject>();
  const [opened, setOpened] = useState<Set<number>>(new Set());
  const pre = kind === EcmKind.Pre;
  const toggle = (id: number) =>
    setOpened((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const load = useCallback(() => {
    setError("");
    return getEcmMeeting(kind, id)
      .then(setMeeting)
      .catch((err) => setError(ecmErrorText(err)));
  }, [kind, id]);

  useEffect(() => {
    load();
  }, [load]);

  const closeChild = useCallback(() => setChild(undefined), []);
  const childSaved = () => {
    setChild(undefined);
    load();
    onChanged();
  };

  const upload = async (file?: File) => {
    if (!file || !meeting) return;
    if (fileTooBig(file, ECM_MAX_FILE_MB)) return toast.error(`The file must be ${ECM_MAX_FILE_MB} MB or smaller.`);
    setUploading(true);
    try {
      await uploadEcmMom(kind, meeting.id, file);
      toast.success("Minutes of Meeting uploaded");
      await load();
      onChanged();
    } catch (err) {
      toast.error(ecmErrorText(err));
    } finally {
      setUploading(false);
    }
  };

  const dd = role === EcmRole.Dd;
  const ad = role === EcmRole.Ad;
  const cols = 7 + (pre ? 1 : 0) + (ad || pre ? 1 : 0);

  if (formProject && meeting) {
    return (
      <PreEcmFormDialog
        meetingId={meeting.id}
        project={formProject}
        onClose={() => setFormProject(undefined)}
        onChanged={() => {
          load();
          onChanged();
        }}
      />
    );
  }
  if (child === "edit" && meeting) {
    return <MeetingDialog kind={kind} mode={EcmDialogMode.Edit} meeting={meeting} withProjects onClose={closeChild} onSaved={childSaved} />;
  }
  if (child === "status" && meeting) {
    return <StatusDialog kind={kind} meeting={meeting} onClose={closeChild} onSaved={childSaved} />;
  }
  if (child && typeof child === "object" && meeting) {
    return <DecisionDialog kind={kind} meeting={meeting} project={child} onClose={closeChild} onSaved={childSaved} />;
  }

  return (
    <Modal title={meeting ? meeting.name : k.word} subtitle={meeting ? `${k.word} · ${meeting.number}` : "Loading…"} icon={<CalendarDays size={22} />} onClose={onClose}>
      {error && (
        <p className={styles.alert} role="alert">
          {error}
        </p>
      )}
      {meeting && (
        <>
          <dl className={styles.facts}>
            <div>
              <dt>Status</dt>
              <dd>
                <StatusPill status={meeting.status} label={meeting.statusLabel} />
              </dd>
            </div>
            <div>
              <dt>{k.word} date</dt>
              <dd>{formatDay(meeting.date)}</dd>
            </div>
            <div>
              <dt>Projects</dt>
              <dd>
                {meeting.projects} · {meeting.marked} marked · {meeting.pending} pending
              </dd>
            </div>
            <div>
              <dt>Minutes of Meeting</dt>
              <dd>{meeting.mom ? <FileLink path={meeting.mom} label="Open MoM" /> : "Not uploaded"}</dd>
            </div>
            {meeting.remarks && (
              <div className={styles.factWide}>
                <dt>Remarks</dt>
                <dd>{meeting.remarks}</dd>
              </div>
            )}
            {meeting.rescheduleReason && (
              <div className={styles.factWide}>
                <dt>Reschedule reason</dt>
                <dd>{meeting.rescheduleReason}</dd>
              </div>
            )}
          </dl>

          {dd && (
            <div className={styles.actionsRow}>
              <button type="button" className={styles.btn} disabled={!meeting.canEdit} onClick={() => setChild("edit")}>
                <Pencil size={16} /> Edit {k.word}
              </button>
              <label className={styles.btn} data-disabled={!meeting.canEdit || uploading}>
                <Upload size={16} /> {uploading ? "Uploading…" : meeting.mom ? "Replace MoM" : "Upload MoM"}
                <input type="file" accept={MOM_ACCEPT} hidden disabled={!meeting.canEdit || uploading} onChange={(e) => {
                    upload(e.target.files?.[0]);
                    e.target.value = "";
                  }} aria-label="Upload Minutes of Meeting" />
              </label>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                disabled={!meeting.canChangeStatus && !meeting.canMarkCleared}
                onClick={() => setChild("status")}
              >
                <RefreshCw size={16} /> Change status
              </button>
            </div>
          )}
          {ad && !meeting.meetingDateReached && (
            <p className={styles.note}>You can record decisions on or after {formatDay(meeting.date)}.</p>
          )}

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Sr #</th>
                  <th>Project</th>
                  <th>Department</th>
                  <th>Cost (Rs M)</th>
                  <th>Reviewed by</th>
                  <th>Decision</th>
                  <th>Remarks</th>
                  {pre && <th>Form</th>}
                  {(ad || pre) && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {meeting.projectRows.length === 0 ? (
                  <tr className={styles.emptyRow}>
                    <td colSpan={cols}>
                      <b>No project on this {k.word} yet</b>
                      {dd && meeting.canEdit ? "Add projects with Edit." : ""}
                    </td>
                  </tr>
                ) : (
                  meeting.projectRows.map((p, i) => (
                    <Fragment key={p.pcivId}>
                      <tr>
                        <td>{i + 1}</td>
                        <td>
                          <b>{p.name}</b>
                          {p.gsNo && <span className={styles.sub}>GS {p.gsNo}</span>}
                          {(p.type || p.sneLabel) && <span className={styles.sub}>{[p.type, p.sneLabel].filter(Boolean).join(" · ")}</span>}
                        </td>
                        <td>{p.department ?? "–"}</td>
                        <td>{formatCost(p.cost)}</td>
                        <td>{p.reviewedBy ?? "–"}</td>
                        <td>
                          <DecisionPill decision={p.decision} label={p.decisionLabel} />
                          {p.decision !== EcmDecision.Pending && !p.markingComplete && <span className={styles.sub}>Marking not complete</span>}
                        </td>
                        <td>
                          {p.remarks ?? "–"}
                          {p.deferralReason && <span className={styles.sub}>Reason: {p.deferralReason}</span>}
                          {ecm && <SneDetails project={p} />}
                          <FileLink path={p.deferredAttachment} label="Deferral file" />
                        </td>
                        {pre && (
                          <td>
                            <FormBadge project={p} />
                          </td>
                        )}
                        {(ad || pre) && (
                          <td>
                            <div className={styles.rowActions}>
                              {ad && pre && p.form && (
                                <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={() => setFormProject(p)}>
                                  <ClipboardList size={16} /> {p.form.canEdit ? (p.form.filled ? "Edit form" : "Fill form") : "View form"}
                                </button>
                              )}
                              {ad && p.canRecordDecision && (
                                <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={() => setChild(p)}>
                                  <Gavel size={16} /> Record decision
                                </button>
                              )}
                              {pre && (
                                <button
                                  type="button"
                                  className={styles.btn}
                                  aria-expanded={opened.has(p.pcivId)}
                                  onClick={() => toggle(p.pcivId)}
                                  aria-label={`${opened.has(p.pcivId) ? "Hide" : "Show"} the documents of ${p.name}`}
                                >
                                  <ChevronDown size={16} className={styles.chev} /> Documents
                                </button>
                              )}
                              {!pre && !p.canRecordDecision && "–"}
                            </div>
                            {ad && pre && p.form && !p.form.ready && p.decision === EcmDecision.Pending && (
                              <span className={styles.sub}>Mark the form Ready to record the decision.</span>
                            )}
                          </td>
                        )}
                      </tr>
                      {pre && opened.has(p.pcivId) && (
                        <tr className={styles.docRow}>
                          <td colSpan={cols}>
                            <PreEcmDocuments meetingId={meeting.id} pcivId={p.pcivId} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <p className={styles.hint}>{plural(meeting.projectRows.length, "project")} shown.</p>
        </>
      )}
    </Modal>
  );
};

export default MeetingDetail;
