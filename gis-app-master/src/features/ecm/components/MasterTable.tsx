"use client";
import { formatDay } from "@/features/live-streaming/utils";
import { FolderOpen, Plus, Table2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { DASHBOARD_PATH, ECM_KIND, ECM_PATHS } from "../constants";
import { EcmDialogMode, EcmRole } from "../enums";
import { useEcmRole } from "../hooks";
import { ecmErrorText, getEcmMeetings } from "../services";
import { EcmMasterTableProps, EcmMeeting } from "../types";
import styles from "./Ecm.module.css";
import MeetingDetail from "./MeetingDetail";
import MeetingDialog from "./MeetingDialog";
import PageHead from "./PageHead";
import StatusPill from "./StatusPill";

const MasterTable = ({ kind }: EcmMasterTableProps) => {
  const k = ECM_KIND[kind];
  const role = useEcmRole();
  const [rows, setRows] = useState<EcmMeeting[]>();
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<number>();

  const load = useCallback(() => {
    if (!role) return;
    setError("");
    getEcmMeetings(kind, role)
      .then((l) => setRows(l.rows))
      .catch((err) => {
        setRows([]);
        setError(ecmErrorText(err));
      });
  }, [kind, role]);

  useEffect(() => {
    load();
  }, [load]);

  const close = useCallback(() => setAdding(false), []);
  const closeDetail = useCallback(() => setOpen(undefined), []);
  const dd = role === EcmRole.Dd;

  return (
    <div className={styles.page}>
      <PageHead
        icon={<Table2 size={30} />}
        title={`${k.word} Master Table`}
        subtitle={`Every ${k.word} with its number, status and date.${dd ? ` Add a new ${k.word} with the button on the right.` : ""}`}
        back={{ href: ECM_PATHS.hub, label: "Back to ECMs" }}
        crumbs={[{ href: DASHBOARD_PATH, label: "Evaluation" }, { href: ECM_PATHS.hub, label: "ECMs" }, { label: `${k.word} Master Table` }]}
        actions={
          dd && (
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setAdding(true)}>
              <Plus size={18} /> Add {k.word}
            </button>
          )
        }
      />

      <div className={styles.card}>
        <div className={styles.tableHead}>
          <h2>All {k.plural}</h2>
          <span>{rows?.length ?? 0} in total</span>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Sr #</th>
                <th>{k.word} Name</th>
                <th>{k.word} Number</th>
                <th>{k.word} Status</th>
                <th>{k.word} Date</th>
                <th>Projects</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {error || !rows || rows.length === 0 ? (
                <tr className={styles.emptyRow}>
                  <td colSpan={7}>
                    <b>{error || (rows ? `No ${k.word} yet` : "Loading…")}</b>
                    {!error && rows && dd && `Add the first one with Add ${k.word}. It starts In Progress; its number cannot be used twice.`}
                  </td>
                </tr>
              ) : (
                rows.map((m, i) => (
                  <tr key={m.id}>
                    <td>{i + 1}</td>
                    <td>
                      <b>{m.name}</b>
                    </td>
                    <td>
                      <span className={styles.number}>{m.number}</span>
                    </td>
                    <td>
                      <StatusPill status={m.status} label={m.statusLabel} />
                    </td>
                    <td>{formatDay(m.date)}</td>
                    <td>{m.projects}</td>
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

      {adding && (
        <MeetingDialog
          kind={kind}
          mode={EcmDialogMode.Create}
          withProjects
          onClose={close}
          onSaved={() => {
            close();
            load();
          }}
        />
      )}
      {open !== undefined && role && <MeetingDetail kind={kind} id={open} role={role} onClose={closeDetail} onChanged={load} />}
    </div>
  );
};

export default MasterTable;
