"use client";
import { formatDay } from "@/features/live-streaming/utils";
import { CalendarDays, ChevronRight, Pencil, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ECM_KIND, ECM_LISTS, ECM_PATHS, ECM_STATUS_LABEL, ECM_STATUSES } from "../constants";
import { EcmDialogMode, EcmKind, EcmStatus } from "../enums";
import { getEcmMeetings, getEcmWaitingProjects } from "../services";
import { EcmListPageProps, EcmMeeting, EcmStatusFilter } from "../types";
import styles from "./Ecm.module.css";
import MeetingDialog from "./MeetingDialog";
import PageHead from "./PageHead";
import StatusPill from "./StatusPill";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const EcmListPage = ({ initialList }: EcmListPageProps) => {
  const router = useRouter();
  const [list, setList] = useState(initialList);
  const config = ECM_LISTS.find((l) => l.id === list) ?? ECM_LISTS[0];
  const k = ECM_KIND[config.kind];
  const [meetings, setMeetings] = useState<Partial<Record<EcmKind, EcmMeeting[]>>>({});
  const [waiting, setWaiting] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<EcmStatusFilter>(EcmStatus.InProgress);
  const [dialog, setDialog] = useState<{ mode: EcmDialogMode; meeting?: EcmMeeting }>();

  const load = useCallback(async () => {
    const [pre, ecm, wait] = await Promise.all([
      getEcmMeetings(EcmKind.Pre),
      getEcmMeetings(EcmKind.Ecm),
      getEcmWaitingProjects(config.kind),
    ]);
    setMeetings({ [EcmKind.Pre]: pre, [EcmKind.Ecm]: ecm });
    setWaiting(wait.length);
  }, [config.kind]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    router.replace(ECM_PATHS.list(list), { scroll: false });
  }, [list, router]);

  const rows = meetings[config.kind];
  const found = useMemo(() => {
    const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return (rows ?? []).filter((m) => words.every((w) => [m.name, m.number].join(" ").toLowerCase().includes(w)));
  }, [rows, search]);
  const shown = status === "all" ? found : found.filter((m) => m.status === status);
  const count = (s: EcmStatusFilter) => (s === "all" ? found.length : found.filter((m) => m.status === s).length);
  const inProgress = (kind: EcmKind) => (meetings[kind] ?? []).filter((m) => m.status === EcmStatus.InProgress).length;

  const closeDialog = useCallback(() => setDialog(undefined), []);

  return (
    <div className={styles.page}>
      <PageHead
        icon={<CalendarDays size={30} />}
        title={config.title}
        subtitle={`${plural(waiting, "project")} ready for ${config.kind === EcmKind.Pre ? "a" : "an"} ${k.word}. Add them in Create ${k.word}, or to ${config.kind === EcmKind.Pre ? "a" : "an"} ${k.word} with Edit.`}
        back={{ href: ECM_PATHS.hub, label: "Back to ECMs" }}
        crumbs={[{ href: "/dashboard", label: "Evaluation" }, { href: ECM_PATHS.hub, label: "ECMs" }, { label: config.title }]}
        actions={
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setDialog({ mode: EcmDialogMode.Create })}>
            <Plus size={18} /> Create {k.word}
          </button>
        }
      />

      <div className={`${styles.card} ${styles.searchCard}`}>
        <label className={styles.search}>
          <Search size={20} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search by ${k.word} name, number or project`}
            aria-label={`Search the ${k.plural}`}
          />
        </label>
        <div className={styles.listSwitch} role="group" aria-label="List">
          List
          {ECM_LISTS.map((l, i) => (
            <span key={l.id} className={styles.listSwitch}>
              {i > 0 && <ChevronRight size={18} aria-hidden="true" />}
              <button type="button" className={styles.pill} aria-pressed={l.id === list} onClick={() => setList(l.id)}>
                {l.title} <b>{inProgress(l.kind)}</b>
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.tableHead}>
          <h2>{config.title}</h2>
          <span>
            Showing {shown.length} of {found.length}
          </span>
        </div>
        <div className={styles.statusBar} role="group" aria-label="Status">
          Status
          {(["all", ...ECM_STATUSES] as EcmStatusFilter[]).map((s) => (
            <button
              key={s}
              type="button"
              className={styles.pill}
              data-status={s === "all" ? undefined : s}
              aria-pressed={status === s}
              onClick={() => setStatus(s)}
            >
              {s === "all" ? "All" : ECM_STATUS_LABEL[s]} <b>{count(s)}</b>
            </button>
          ))}
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Sr #</th>
                <th>{k.word} Name</th>
                <th>{k.word} Number</th>
                <th>{k.word} Status</th>
                <th>Remarks</th>
                <th>{k.word} Date</th>
                <th>Project Details</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 ? (
                <tr className={styles.emptyRow}>
                  <td colSpan={8}>
                    <b>No {k.word} {status === "all" ? "yet" : `is ${ECM_STATUS_LABEL[status]}`}</b>
                    Create {config.kind === EcmKind.Pre ? "a" : "an"} {k.word} with the button above.
                  </td>
                </tr>
              ) : (
                shown.map((m, i) => (
                  <tr key={m.id}>
                    <td>{i + 1}</td>
                    <td>
                      <b>{m.name}</b>
                    </td>
                    <td>
                      <span className={styles.number}>{m.number}</span>
                    </td>
                    <td>
                      <StatusPill status={m.status} />
                    </td>
                    <td className={m.remarks ? undefined : styles.muted}>
                      {m.remarks || "No remarks yet"}
                      {m.statusDate && (
                        <>
                          <br />
                          <small className={styles.muted}>Status updated {formatDay(m.statusDate)}</small>
                        </>
                      )}
                    </td>
                    <td>
                      <b>{formatDay(m.date)}</b>
                    </td>
                    <td>
                      <button type="button" className={styles.btnSoft} onClick={() => setDialog({ mode: EcmDialogMode.Edit, meeting: m })}>
                        {m.projects ? plural(m.projects, "project") : "No projects yet"}
                        {config.kind === EcmKind.Ecm && m.projects > 0 && ` · ${m.cleared} cleared · ${m.deferred} deferred`}
                      </button>
                    </td>
                    <td>
                      <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={() => setDialog({ mode: EcmDialogMode.Edit, meeting: m })}>
                        <Pencil size={16} /> Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className={styles.muted}>
        <Link href={config.kind === EcmKind.Pre ? ECM_PATHS.preMaster : ECM_PATHS.master}>Open the {k.word} Master Table</Link>
      </p>

      {dialog && (
        <MeetingDialog
          kind={config.kind}
          mode={dialog.mode}
          meeting={dialog.meeting}
          withProjects
          onClose={closeDialog}
          onSaved={() => {
            closeDialog();
            load();
          }}
        />
      )}
    </div>
  );
};

export default EcmListPage;
