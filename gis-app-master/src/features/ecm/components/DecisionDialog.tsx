"use client";
import { formatDay } from "@/features/live-streaming/utils";
import { CircleCheck, Gavel, Plus, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { DECISION_ACCEPT, ECM_DECISION_LABEL, ECM_KIND, ECM_MAX_FILE_MB, SNE_TYPE_LABEL } from "../constants";
import { EcmDecision, EcmKind, SneType } from "../enums";
import { ecmErrorText, saveEcmDecision, savePreEcmDecision } from "../services";
import { EcmDecisionDialogProps, SneCostHead, SnePost, SneRowInput } from "../types";
import { fileTooBig } from "../utils";
import styles from "./Ecm.module.css";
import Modal from "./Modal";

type Choice = EcmDecision.Cleared | EcmDecision.Deferred;

const NEW_POST: SnePost = { postName: "", demandedQuantity: 0, recommendedQuantity: 0, monthly: 0, yearly: 0 };
const NEW_COST: SneCostHead = { headName: "", demandedCost: 0, recommendedCost: 0, monthly: 0, yearly: 0 };

const postError = ({ row, file }: SneRowInput<SnePost>) =>
  !row.postName.trim()
    ? "Enter the post name."
    : !(row.demandedQuantity > 0)
      ? "Demanded quantity must be more than 0."
      : row.recommendedQuantity < 0
        ? "Recommended quantity cannot be negative."
        : !file
          ? "Attach the file for this post."
          : "";

const costError = ({ row, file }: SneRowInput<SneCostHead>) =>
  !row.headName.trim()
    ? "Enter the cost head name."
    : !(row.demandedCost > 0)
      ? "Demanded cost must be more than 0."
      : row.recommendedCost < 0
        ? "Recommended cost cannot be negative."
        : !file
          ? "Attach the file for this cost head."
          : "";

const DecisionDialog = ({ kind, meeting, project, onClose, onSaved }: EcmDecisionDialogProps) => {
  const k = ECM_KIND[kind];
  const ecm = kind === EcmKind.Ecm;
  const [choice, setChoice] = useState<Choice>();
  const [decision, setDecision] = useState("");
  const [remarks, setRemarks] = useState("");
  const [deferralReason, setDeferralReason] = useState("");
  const [attachment, setAttachment] = useState<File>();
  const [sne, setSne] = useState<boolean>();
  const [sneType, setSneType] = useState<SneType>();
  const [posts, setPosts] = useState<SneRowInput<SnePost>[]>([{ row: NEW_POST }]);
  const [costs, setCosts] = useState<SneRowInput<SneCostHead>[]>([{ row: NEW_COST }]);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const cleared = choice === EcmDecision.Cleared;
  const deferred = choice === EcmDecision.Deferred;
  const withPosts = ecm && cleared && sne && (sneType === SneType.Posts || sneType === SneType.Both);
  const withCosts = ecm && cleared && sne && (sneType === SneType.Cost || sneType === SneType.Both);
  const files = [attachment, ...posts.map((p) => p.file), ...costs.map((c) => c.file)];

  const errors = {
    choice: !choice ? "Choose Cleared or Deferred." : "",
    decision: ecm && !decision.trim() ? "Write the DG decision." : "",
    remarks: !remarks.trim() ? "Remarks are required." : "",
    deferralReason: !ecm && deferred && !deferralReason.trim() ? "Write the deferral reason." : "",
    attachment: ecm && deferred && !attachment ? "Attach the deferral file." : "",
    sne: ecm && cleared && sne === undefined ? "Choose if SNE is required." : "",
    sneType: ecm && cleared && sne && !sneType ? "Choose Posts, Cost or both." : "",
    posts: withPosts ? posts.map(postError).find(Boolean) ?? "" : "",
    costs: withCosts ? costs.map(costError).find(Boolean) ?? "" : "",
    size: files.some((f) => fileTooBig(f, ECM_MAX_FILE_MB)) ? `Every file must be ${ECM_MAX_FILE_MB} MB or smaller.` : "",
  };

  const submit = async () => {
    setTried(true);
    setError("");
    if (!choice || Object.values(errors).some(Boolean)) return;
    setBusy(true);
    try {
      if (ecm) {
        await saveEcmDecision(meeting.id, project.pcivId, {
          status: choice,
          decision,
          remarks,
          deferredAttachment: attachment,
          isSneRequired: sne,
          sneType,
          posts: withPosts ? posts : [],
          costHeads: withCosts ? costs : [],
        });
      } else {
        await savePreEcmDecision(meeting.id, project.pcivId, { status: choice, remarks, deferralReason });
      }
      toast.success(`Decision saved: ${ECM_DECISION_LABEL[choice]}`);
      onSaved();
    } catch (err) {
      setError(ecmErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  const setPost = (i: number, patch: Partial<SnePost>, file?: File | null) =>
    setPosts((now) => now.map((p, j) => (j === i ? { row: { ...p.row, ...patch }, file: file === undefined ? p.file : file ?? undefined } : p)));
  const setCost = (i: number, patch: Partial<SneCostHead>, file?: File | null) =>
    setCosts((now) => now.map((c, j) => (j === i ? { row: { ...c.row, ...patch }, file: file === undefined ? c.file : file ?? undefined } : c)));

  const canSave = project.canRecordDecision && meeting.meetingDateReached;

  return (
    <Modal
      title={ecm ? "Record the DG decision" : "Record the Pre ECM decision"}
      subtitle={`${project.name}${project.gsNo ? ` · GS ${project.gsNo}` : ""} · ${meeting.name}`}
      icon={<Gavel size={22} />}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <span>Saved only once. It cannot be changed later.</span>
          <button type="button" className={styles.btn} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={busy || !canSave}>
            <CircleCheck size={18} /> {busy ? "Please wait…" : "Save decision"}
          </button>
        </>
      }
    >
      {!meeting.meetingDateReached && (
        <p className={styles.note}>
          The decision can be saved on or after the {k.word} date, {formatDay(meeting.date)}.
        </p>
      )}
      {error && (
        <p className={styles.alert} role="alert">
          {error}
        </p>
      )}

      <div className={styles.radios} role="radiogroup" aria-label="Decision">
        {[EcmDecision.Cleared, EcmDecision.Deferred].map((d) => (
          <label key={d} className={styles.radio} data-decision={d}>
            <input type="radio" name="decision" checked={choice === d} onChange={() => setChoice(d as Choice)} />
            {ECM_DECISION_LABEL[d]}
          </label>
        ))}
      </div>
      {tried && errors.choice && <p className={styles.fieldError}>{errors.choice}</p>}

      <div className={styles.fields}>
        {ecm && (
          <label className={`${styles.field} ${styles.full}`}>
            <span>
              DG decision <abbr title="required">*</abbr>
            </span>
            <input value={decision} onChange={(e) => setDecision(e.target.value)} placeholder="What the DG decided" />
            {tried && errors.decision && <span className={styles.fieldError}>{errors.decision}</span>}
          </label>
        )}
        {!ecm && deferred && (
          <label className={`${styles.field} ${styles.full}`}>
            <span>
              Deferral reason <abbr title="required">*</abbr>
            </span>
            <input value={deferralReason} onChange={(e) => setDeferralReason(e.target.value)} />
            {tried && errors.deferralReason && <span className={styles.fieldError}>{errors.deferralReason}</span>}
          </label>
        )}
        <label className={`${styles.field} ${styles.full}`}>
          <span>
            Remarks <abbr title="required">*</abbr>
          </span>
          <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          {tried && errors.remarks && <span className={styles.fieldError}>{errors.remarks}</span>}
        </label>

        {ecm && deferred && (
          <div className={`${styles.field} ${styles.full}`}>
            <span>
              Deferral file <abbr title="required">*</abbr>
            </span>
            <label className={styles.upload}>
              <Upload size={20} />
              {attachment ? attachment.name : "Attach image, PDF, DOC or DOCX"}
              <input type="file" accept={DECISION_ACCEPT} onChange={(e) => setAttachment(e.target.files?.[0])} aria-label="Deferral file" />
            </label>
            {tried && errors.attachment && <span className={styles.fieldError}>{errors.attachment}</span>}
          </div>
        )}

        {ecm && cleared && (
          <div className={`${styles.field} ${styles.full}`} role="radiogroup" aria-label="SNE required">
            <span>
              SNE required? <abbr title="required">*</abbr>
            </span>
            <div className={styles.radios}>
              {[true, false].map((v) => (
                <label key={String(v)} className={styles.radio}>
                  <input type="radio" name="sne" checked={sne === v} onChange={() => setSne(v)} />
                  {v ? "Yes" : "No"}
                </label>
              ))}
            </div>
            {tried && errors.sne && <span className={styles.fieldError}>{errors.sne}</span>}
          </div>
        )}

        {ecm && cleared && sne && (
          <div className={`${styles.field} ${styles.full}`} role="radiogroup" aria-label="SNE type">
            <span>
              SNE type <abbr title="required">*</abbr>
            </span>
            <div className={styles.radios}>
              {[SneType.Posts, SneType.Cost, SneType.Both].map((t) => (
                <label key={t} className={styles.radio}>
                  <input type="radio" name="sneType" checked={sneType === t} onChange={() => setSneType(t)} />
                  {SNE_TYPE_LABEL[t]}
                </label>
              ))}
            </div>
            {tried && errors.sneType && <span className={styles.fieldError}>{errors.sneType}</span>}
          </div>
        )}
      </div>

      {withPosts && (
        <section className={styles.section}>
          <h3 className={styles.step}>Posts</h3>
          {posts.map((p, i) => (
            <fieldset key={i} className={styles.rowCard} aria-label={`Post ${i + 1}`}>
              {posts.length > 1 && (
                <button type="button" className={styles.rowRemove} onClick={() => setPosts((now) => now.filter((_, j) => j !== i))} aria-label={`Remove post ${i + 1}`}>
                  <Trash2 size={16} />
                </button>
              )}
              <label className={`${styles.field} ${styles.full}`}>
                <span>Post name</span>
                <input value={p.row.postName} onChange={(e) => setPost(i, { postName: e.target.value })} />
              </label>
              <label className={styles.field}>
                <span>Demanded</span>
                <input type="number" min={1} value={p.row.demandedQuantity || ""} onChange={(e) => setPost(i, { demandedQuantity: Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span>Recommended</span>
                <input type="number" min={0} value={p.row.recommendedQuantity || ""} onChange={(e) => setPost(i, { recommendedQuantity: Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span>Monthly (Rs)</span>
                <input type="number" min={0} value={p.row.monthly || ""} onChange={(e) => setPost(i, { monthly: Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span>Yearly (Rs)</span>
                <input type="number" min={0} value={p.row.yearly || ""} onChange={(e) => setPost(i, { yearly: Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span>File</span>
                <input type="file" accept={DECISION_ACCEPT} onChange={(e) => setPost(i, {}, e.target.files?.[0] ?? null)} aria-label={`Post ${i + 1} file`} />
              </label>
            </fieldset>
          ))}
          {tried && errors.posts && <p className={styles.fieldError}>{errors.posts}</p>}
          <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={() => setPosts((now) => [...now, { row: NEW_POST }])}>
            <Plus size={16} /> Add post
          </button>
        </section>
      )}

      {withCosts && (
        <section className={styles.section}>
          <h3 className={styles.step}>Cost heads</h3>
          {costs.map((c, i) => (
            <fieldset key={i} className={styles.rowCard} aria-label={`Cost head ${i + 1}`}>
              {costs.length > 1 && (
                <button type="button" className={styles.rowRemove} onClick={() => setCosts((now) => now.filter((_, j) => j !== i))} aria-label={`Remove cost head ${i + 1}`}>
                  <Trash2 size={16} />
                </button>
              )}
              <label className={`${styles.field} ${styles.full}`}>
                <span>Head name</span>
                <input value={c.row.headName} onChange={(e) => setCost(i, { headName: e.target.value })} />
              </label>
              <label className={styles.field}>
                <span>Demanded (Rs M)</span>
                <input type="number" min={0} step="0.01" value={c.row.demandedCost || ""} onChange={(e) => setCost(i, { demandedCost: Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span>Recommended (Rs M)</span>
                <input type="number" min={0} step="0.01" value={c.row.recommendedCost || ""} onChange={(e) => setCost(i, { recommendedCost: Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span>Monthly (Rs)</span>
                <input type="number" min={0} value={c.row.monthly || ""} onChange={(e) => setCost(i, { monthly: Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span>Yearly (Rs)</span>
                <input type="number" min={0} value={c.row.yearly || ""} onChange={(e) => setCost(i, { yearly: Number(e.target.value) })} />
              </label>
              <label className={styles.field}>
                <span>File</span>
                <input type="file" accept={DECISION_ACCEPT} onChange={(e) => setCost(i, {}, e.target.files?.[0] ?? null)} aria-label={`Cost head ${i + 1} file`} />
              </label>
            </fieldset>
          ))}
          {tried && errors.costs && <p className={styles.fieldError}>{errors.costs}</p>}
          <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={() => setCosts((now) => [...now, { row: NEW_COST }])}>
            <Plus size={16} /> Add cost head
          </button>
        </section>
      )}
      {tried && errors.size && <p className={styles.fieldError}>{errors.size}</p>}
    </Modal>
  );
};

export default DecisionDialog;
