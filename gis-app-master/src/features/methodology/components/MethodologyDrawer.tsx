"use client";
import Loader from "@/components/Loader/Loader";
import DocumentsMenu from "@/features/proformas/components/DocumentsMenu";
import styles from "@/features/proformas/components/Proformas.module.css";
import { ProformaDocument } from "@/features/proformas/adapters";
import { backendFileUrl } from "@/utils";
import { getSession } from "@/utils/session";
import { Check, ChevronUp, Clock, ExternalLink, Files, FilePenLine, FileText, NotebookText, Undo2, Users, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import ReactMarkdown from "react-markdown";
import { NEEDS_PERSON, WEB_ACTIONS } from "../constants";
import { MethodologyAction, MethodologyDrawerMode } from "../enums";
import {
  getMethodology,
  getMethodologyButtons,
  getMethodologyDocuments,
  getMethodologyForwardTargets,
  getMethodologyHistory,
  getMethodologyPdf,
  methodologyErrorCode,
  methodologyErrorText,
  pressMethodologyAction,
} from "../services";
import {
  MethodologyButtons,
  MethodologyDetail,
  MethodologyDrawerProps,
  MethodologyPerson,
  MethodologySectionProps,
  MethodologyStep,
} from "../types";
import MethodologyHistory from "./MethodologyHistory";

const RemarksEditor = dynamic(() => import("@/components/RemarksEditor/RemarksEditor"), { ssr: false });

const Section = ({ icon, title, defaultOpen, children }: MethodologySectionProps) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={styles.section}>
      <button type="button" className={styles.sectionHead} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className={styles.sectionIcon}>{icon}</span>
        <h3>{title}</h3>
        <span className={styles.chevron} aria-hidden="true">
          <ChevronUp size={18} />
        </span>
      </button>
      {open && children}
    </section>
  );
};

const MethodologyDrawer = ({ row, mode, onClose, onActed }: MethodologyDrawerProps) => {
  const acting = mode === MethodologyDrawerMode.Act;
  const [detail, setDetail] = useState<MethodologyDetail>();
  const [view, setView] = useState<MethodologyButtons>();
  const [steps, setSteps] = useState<MethodologyStep[]>();
  const [targets, setTargets] = useState<MethodologyPerson[]>([]);
  const [documents, setDocuments] = useState<ProformaDocument[]>();
  const [loadError, setLoadError] = useState("");
  const [toUserId, setToUserId] = useState<number>();
  const [remarks, setRemarks] = useState("");
  const [remarksError, setRemarksError] = useState("");
  const [referBack, setReferBack] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pdfPath, setPdfPath] = useState<string | null>(null);
  const [openDoc, setOpenDoc] = useState<ProformaDocument | null>(null);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const [d, trail, buttons] = await Promise.all([
        getMethodology(row.id),
        getMethodologyHistory(row.id).catch(() => [] as MethodologyStep[]),
        acting ? getMethodologyButtons(row.id) : Promise.resolve(undefined),
      ]);
      setDetail(d);
      setSteps(trail);
      setView(buttons);
      getMethodologyDocuments(d.pcivId ?? row.pcivId).then(setDocuments);
      const forward = buttons?.buttons.some((b) => NEEDS_PERSON.has(b.action) && b.enabled);
      const people = forward ? await getMethodologyForwardTargets(row.id) : [];
      setTargets(people);
      setToUserId(people.length === 1 ? people[0].userId : undefined);
    } catch (err) {
      setSteps((s) => s ?? []);
      setDocuments((d) => d ?? []);
      setLoadError(methodologyErrorText(err));
    }
  }, [row.id, row.pcivId, acting]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (openDoc) setOpenDoc(null);
      else if (pdfPath) setPdfPath(null);
      else onClose();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [pdfPath, openDoc, onClose]);

  const closePdf = () => {
    setPdfPath(null);
    setOpenDoc(null);
  };

  const togglePdf = async () => {
    if (pdfPath) return closePdf();
    const path = detail?.pdfPath ?? row.pdfPath ?? (await getMethodologyPdf(row.id).catch(() => undefined));
    if (path) setPdfPath(path);
    else toast.error("The PDF of this methodology is not ready yet.");
  };

  const webButtons = (view?.buttons ?? []).filter((b) => WEB_ACTIONS.has(b.action));
  const referButton = webButtons.find((b) => b.action === MethodologyAction.ReferBack);
  const mainButton = webButtons.find((b) => b.action !== MethodologyAction.ReferBack);
  const refer = referBack || (!mainButton && !!referButton);
  const chosen = refer ? referButton : mainButton;
  const personNeeded = !refer && !!mainButton && NEEDS_PERSON.has(mainButton.action);
  const referTo = steps?.length ? steps[steps.length - 1].from : undefined;

  const myName =
    [getSession("deptUserFirstName"), getSession("deptUserLastName")].filter(Boolean).join(" ") || getSession("userName") || "";

  const press = async () => {
    if (!chosen) return;
    if (refer && !remarks.trim()) {
      setRemarksError("Remarks are required to refer back.");
      return;
    }
    if (personNeeded && !toUserId) return;
    setRemarksError("");
    setBusy(true);
    try {
      const result = await pressMethodologyAction(row.id, chosen.action, { remarks: remarks.trim(), toUserId });
      toast.success(`${chosen.label}: ${result.statusName !== "–" ? `now ${result.statusName}` : row.projectName}`);
      onActed();
    } catch (err) {
      toast.error(methodologyErrorText(err));
      const code = methodologyErrorCode(err);
      if (code === 403 || code === 409) await load();
    } finally {
      setBusy(false);
    }
  };

  const kicker = `${acting ? "Comment" : "Methodology History"} · GS No. ${row.gsNo || "–"}`;
  const pdfOn = !!pdfPath && pdfPath === (detail?.pdfPath ?? row.pdfPath);

  return (
    <div className={styles.drawerRoot} data-type="methodology" data-doc={openDoc ? "open" : undefined}>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />

      {pdfPath && (
        <div className={styles.panels}>
          <aside className={styles.pdfPanel} aria-label="Methodology PDF">
            <div className={styles.pdfHead}>
              <span className={styles.headIcon}>
                <FileText size={22} />
              </span>
              <div className={styles.headTitle}>
                <small>Methodology PDF · GS No. {row.gsNo || "–"}</small>
                <h2>{row.projectName}</h2>
              </div>
              <button type="button" className={styles.close} onClick={closePdf} aria-label="Close the PDF">
                <X size={20} />
              </button>
            </div>
            <div className={styles.pdfTools}>
              <DocumentsMenu documents={documents} activeId={openDoc?.id} onSelect={setOpenDoc} />
              <a
                className={`${styles.btn} ${openDoc ? styles.iconOnly : ""}`}
                href={backendFileUrl(pdfPath)}
                target="_blank"
                rel="noreferrer"
                title="Open in new window"
                aria-label="Open in new window"
              >
                <ExternalLink size={18} /> {!openDoc && "Open in new window"}
              </a>
            </div>
            <iframe className={styles.pdfFrame} src={backendFileUrl(pdfPath)} title={`${row.projectName} methodology PDF`} />
          </aside>

          {openDoc && (
            <aside className={styles.docPanel} aria-label={`Relevant document: ${openDoc.name}`}>
              <div className={styles.pdfHead}>
                <span className={styles.headIcon}>
                  <Files size={22} />
                </span>
                <div className={styles.headTitle}>
                  <h2>{openDoc.name}</h2>
                </div>
                <a
                  className={`${styles.btn} ${styles.iconOnly}`}
                  href={backendFileUrl(openDoc.path)}
                  target="_blank"
                  rel="noreferrer"
                  title="Open in new window"
                  aria-label="Open in new window"
                >
                  <ExternalLink size={18} />
                </a>
                <button type="button" className={styles.close} onClick={() => setOpenDoc(null)} aria-label="Close the document">
                  <X size={20} />
                </button>
              </div>
              <iframe key={openDoc.id} className={styles.pdfFrame} src={backendFileUrl(openDoc.path)} title={openDoc.name} />
            </aside>
          )}
        </div>
      )}

      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label={kicker}>
        <div className={styles.drawerHead}>
          <span className={styles.headIcon}>{acting ? <FilePenLine size={22} /> : <Clock size={22} />}</span>
          <div className={styles.headTitle}>
            <small>{kicker}</small>
            <h2>{row.projectName}</h2>
          </div>
          <button
            type="button"
            className={`${styles.btn} ${styles.pdfButton} ${pdfOn ? styles.pdfButtonOn : ""}`}
            onClick={togglePdf}
            aria-pressed={pdfOn}
          >
            <FileText size={18} /> {pdfOn ? "Close PDF" : "View PDF"}
          </button>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className={styles.drawerBody}>
          {loadError && <p className={styles.errorBox}>{loadError}</p>}

          <Section icon={<NotebookText size={20} />} title="Methodology" defaultOpen={acting}>
            <div className={styles.comment}>
              {!detail && !loadError ? (
                <Loader />
              ) : detail?.methodologyTextValue ? (
                <ReactMarkdown>{detail.methodologyTextValue}</ReactMarkdown>
              ) : (
                <span className={styles.muted}>The methodology text is empty.</span>
              )}
            </div>
          </Section>

          <Section icon={<Clock size={20} />} title="Report History List" defaultOpen={!acting}>
            <MethodologyHistory steps={steps} onPdf={setPdfPath} />
          </Section>

          {acting && (
            <Section icon={<FilePenLine size={20} />} title="Comment" defaultOpen>
              <div className={styles.act}>
                <dl className={styles.factsBox}>
                  <div>
                    <dt>Project:</dt>
                    <dd>
                      (Gs. No- {row.gsNo || "–"}) {row.projectName}
                    </dd>
                  </div>
                  {myName && (
                    <div>
                      <dt>Name:</dt>
                      <dd>{myName}</dd>
                    </div>
                  )}
                </dl>

                {!view && !loadError ? (
                  <Loader />
                ) : view ? (
                  <>
                    <div className={styles.with}>
                      <span className={styles.statusChip}>{view.statusName}</span>
                      {view.withUser && <span>With: {view.withUser}</span>}
                    </div>
                    {view.note && <p className={styles.note}>{view.note}</p>}

                    {webButtons.length === 0 ? (
                      <p className={styles.muted}>There is nothing for you to do on this methodology now.</p>
                    ) : (
                      <>
                        <div>
                          <div className={styles.label}>Description</div>
                          <RemarksEditor
                            placeholder="Description"
                            ariaLabel="Description"
                            onChange={(value) => {
                              setRemarks(value);
                              setRemarksError("");
                            }}
                          />
                          {remarksError && <p className={styles.fieldError}>{remarksError}</p>}
                        </div>

                        {referButton && mainButton && (
                          <label className={`${styles.check} ${referBack ? styles.checkOn : ""}`}>
                            <input type="checkbox" checked={referBack} onChange={() => setReferBack(!referBack)} />
                            Referback: {referTo ?? "one level back"}
                          </label>
                        )}

                        {personNeeded && (
                          <div className={styles.forwardTo}>
                            <Users size={20} />
                            {targets.length === 0 ? (
                              <span className="text-danger">There is no one to send this to.</span>
                            ) : targets.length === 1 ? (
                              <span>
                                Send to:{" "}
                                <b>
                                  {targets[0].name}
                                  {targets[0].designation ? ` (${targets[0].designation})` : ""}
                                </b>
                              </span>
                            ) : (
                              <select
                                value={toUserId ?? ""}
                                onChange={(e) => setToUserId(e.target.value ? Number(e.target.value) : undefined)}
                                aria-label="Select Director"
                              >
                                <option value="">Select Director</option>
                                {targets.map((p) => (
                                  <option key={p.userId} value={p.userId}>
                                    {p.name}
                                    {p.designation ? ` (${p.designation})` : ""}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        )}

                        {chosen && !chosen.enabled && chosen.disabledReason && (
                          <p className={styles.note}>{chosen.disabledReason}</p>
                        )}
                      </>
                    )}
                  </>
                ) : null}
              </div>
            </Section>
          )}
        </div>

        <div className={styles.drawerFoot}>
          <button type="button" className={styles.btn} onClick={onClose}>
            Close
          </button>
          {acting && chosen && (
            <button
              type="button"
              disabled={busy || !chosen.enabled || (personNeeded && !toUserId)}
              onClick={press}
              className={`${styles.btn} ${refer ? styles.btnRose : styles.btnPrimary}`}
            >
              {refer ? <Undo2 size={18} /> : <Check size={18} />}
              {busy ? "Please wait…" : chosen.label}
            </button>
          )}
        </div>
      </aside>
    </div>
  );
};

export default MethodologyDrawer;
