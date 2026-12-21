"use client";
import { formatDay } from "@/features/live-streaming/utils";
import { CalendarDays, ChevronRight, FolderOpen, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DASHBOARD_PATH, ECM_KIND, ECM_LISTS, ECM_PATHS, ECM_STATUSES, ECM_STATUS_LABEL, SEARCH_DELAY_MS } from "../constants";
import { EcmDialogMode, EcmKind, EcmRole, EcmStatus } from "../enums";
import { ecmErrorText, getEcmEligible, getEcmMeetings } from "../services";
import { EcmList, EcmListPageProps, EcmStatusFilter } from "../types";
import { useEcmRole } from "../hooks";
import { plural } from "../utils";
import styles from "./Ecm.module.css";
import MeetingDetail from "./MeetingDetail";
import MeetingDialog from "./MeetingDialog";
import PageHead from "./PageHead";
import StatusPill from "./StatusPill";

const EcmListPage = ({ initialList }: EcmListPageProps) => {
  const router = useRouter();
  const role = useEcmRole();
  const dd = role === EcmRole.Dd;
  const [list, setList] = useState(initialList);
  const config = ECM_LISTS.find((l) => l.id === list) ?? ECM_LISTS[0];
  const k = ECM_KIND[config.kind];
  const [lists, setLists] = useState<Partial<Record<EcmKind, EcmList>>>({});
  const [error, setError] = useState("");
  const [waiting, setWaiting] = useState<number>();
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<EcmStatusFilter>("all");
  const [creating, setCreating] = useState(false);
  const [open, setOpen] = useState<number>();

  const load = useCallback(async () => {
    if (!role) return;
    setError("");
    try {
      const [pre, ecm] = await Promise.all([getEcmMeetings(EcmKind.Pre, role, query), getEcmMeetings(EcmKind.Ecm, role, query)]);
      setLists({ [EcmKind.Pre]: pre, [EcmKind.Ecm]: ecm });
    } catch (err) {
      setLists({});
      setError(ecmErrorText(err));
    }
    if (role === EcmRole.Dd) {
      getEcmEligible(config.kind)
        .then((p) => setWaiting(p.length))
        .catch(() => setWaiting(undefined));
    }
  }, [role, config.kind, query]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    router.replace(ECM_PATHS.list(list), { scroll: false });
  }, [list, router]);

  const current = lists[config.kind];
  const found = useMemo(() => {
    if (role !== EcmRole.Ad) return current?.rows ?? [];
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return (current?.rows ?? []).filter((m) => words.every((w) => [m.name, m.number, ...m.projectNames].join(" ").toLowerCase().includes(w)));
  }, [current, query, role]);
  const shown = status === "all" ? found : found.filter((m) => m.status === status);
  const count = (s: EcmStatusFilter) => {
    if (current?.counts) return current.counts[s];
    return s === "all" ? found.length : found.filter((m) => m.status === s).length;
  };
  const inProgress = (kind: EcmKind) => (lists[kind]?.rows ?? []).filter((m) => m.status === EcmStatus.InProgress).length;

  const closeCreate = useCallback(() => setCreating(false), []);
  const closeDetail = useCallback(() => setOpen(undefined), []);

  const subtitle = dd
    ? waiting === undefined
      ? `Create ${config.kind === EcmKind.Pre ? "a" : "an"} ${k.word} and add its projects.`
      : `${plural(waiting, "project")} ready for ${config.kind === EcmKind.Pre ? "a" : "an"} ${k.word}. Add them in Create ${k.word}, or open ${config.kind === EcmKind.Pre ? "a" : "an"} ${k.word} and Edit it.`
    : role === EcmRole.Ad
      ? `The ${k.plural} with your projects. Open one to record the decision.`
      : `Every ${k.word} with its projects and decisions.`;

  return (
    <div className={styles.page}>
      <PageHead
        icon={<CalendarDays size={30} />}
        title={config.title}
        subtitle={subtitle}
        back={{ href: ECM_PATHS.hub, label: "Back to ECMs" }}
        crumbs={[{ href: DASHBOARD_PATH, label: "Evaluation" }, { href: ECM_PATHS.hub, label: "ECMs" }, { label: config.title }]}
        actions={
          dd && (
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setCreating(true)}>
              <Plus size={18} /> Create {k.word}
            </button>
          )
        }
      />

      <div className={`${styles.card} ${styles.searchCard}`}>
        <label className={styles.search}>
          <Search size={20} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search by ${k.word} name, number, project or GS No.`}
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
                <th>MoM</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {error ? (
                <tr className={styles.emptyRow}>
                  <td colSpan={9}>
                    <b>{error}</b>
                    Please try again later.
                  </td>
                </tr>
              ) : shown.length === 0 ? (
                <tr className={styles.emptyRow}>
                  <td colSpan={9}>
                    <b>
                      {!current ? "Loading…" : `No ${k.word} ${status === "all" ? "yet" : `is ${ECM_STATUS_LABEL[status]}`}`}
                    </b>
                    {current && dd && `Create ${config.kind === EcmKind.Pre ? "a" : "an"} ${k.word} with the button above.`}
                  </td>
                </tr>
              ) : (
                shown.map((m, i) => (
                  <tr key={m.id}>
                    <td>{i + 1}</td>
                    <td>
                      <b>{m.name}</b>
                      {m.createdBy && <span className={styles.sub}>By {m.createdBy}</span>}
                    </td>
                    <td>
                      <span className={styles.number}>{m.number}</span>
                    </td>
                    <td>
                      <StatusPill status={m.status} label={m.statusLabel} />
                    </td>
                    <td className={m.remarks || m.rescheduleReason ? undefined : styles.muted}>{m.remarks || m.rescheduleReason || "No remarks yet"}</td>
                    <td>
                      <b>{formatDay(m.date)}</b>
                    </td>
                    <td>
                      {m.projects ? plural(m.projects, "project") : "No projects yet"}
                      {m.projects > 0 && (
                        <span className={styles.sub}>
                          {m.cleared} cleared · {m.deferred} deferred · {m.pending} pending
                        </span>
                      )}
                    </td>
                    <td>{m.hasMom ? "Yes" : "No"}</td>
                    <td>
                      <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={() => setOpen(m.id)} aria-label={`Open ${m.name}`}>
                        <FolderOpen size={16} /> Open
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

      {creating && (
        <MeetingDialog
          kind={config.kind}
          mode={EcmDialogMode.Create}
          withProjects
          onClose={closeCreate}
          onSaved={() => {
            closeCreate();
            load();
          }}
        />
      )}
      {open !== undefined && role && <MeetingDetail kind={config.kind} id={open} role={role} onClose={closeDetail} onChanged={load} />}
    </div>
  );
};

export default EcmListPage;
