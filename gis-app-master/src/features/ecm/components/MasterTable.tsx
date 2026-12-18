"use client";
import { formatDay } from "@/features/live-streaming/utils";
import { Plus, Table2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ECM_KIND, ECM_PATHS } from "../constants";
import { EcmDialogMode } from "../enums";
import { getEcmMeetings } from "../services";
import { EcmMasterTableProps, EcmMeeting } from "../types";
import styles from "./Ecm.module.css";
import MeetingDialog from "./MeetingDialog";
import PageHead from "./PageHead";
import StatusPill from "./StatusPill";

const MasterTable = ({ kind }: EcmMasterTableProps) => {
  const k = ECM_KIND[kind];
  const [rows, setRows] = useState<EcmMeeting[]>();
  const [adding, setAdding] = useState(false);

  const load = useCallback(() => getEcmMeetings(kind).then(setRows), [kind]);

  useEffect(() => {
    load();
  }, [load]);

  const close = useCallback(() => setAdding(false), []);

  return (
    <div className={styles.page}>
      <PageHead
        icon={<Table2 size={30} />}
        title={`${k.word} Master Table`}
        subtitle={`Every ${k.word} with its number, status and date. Add a new ${k.word} with the button on the right.`}
        back={{ href: ECM_PATHS.hub, label: "Back to ECMs" }}
        crumbs={[{ href: "/dashboard", label: "Evaluation" }, { href: ECM_PATHS.hub, label: "ECMs" }, { label: `${k.word} Master Table` }]}
        actions={
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setAdding(true)}>
            <Plus size={18} /> Add {k.word}
          </button>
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
              </tr>
            </thead>
            <tbody>
              {!rows || rows.length === 0 ? (
                <tr className={styles.emptyRow}>
                  <td colSpan={5}>
                    <b>No {k.word} yet</b>
                    Add the first one with Add {k.word}. It starts In Progress; its number cannot be used twice.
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
                      <StatusPill status={m.status} />
                    </td>
                    <td>{formatDay(m.date)}</td>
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
          withProjects={false}
          onClose={close}
          onSaved={() => {
            close();
            load();
          }}
        />
      )}
    </div>
  );
};

export default MasterTable;
