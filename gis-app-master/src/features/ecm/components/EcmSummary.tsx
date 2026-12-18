"use client";
import { formatDay } from "@/features/live-streaming/utils";
import { exportDataToExcelNew } from "@/utils/exportToExcel";
import { ChartColumn, Download, Table2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ECM_PATHS } from "../constants";
import { getEcmSummary } from "../services";
import { EcmSummaryRow } from "../types";
import styles from "./Ecm.module.css";
import PageHead from "./PageHead";

const COLUMNS = [
  { key: "sr", label: "Sr #" },
  { key: "ecm", label: "ECM" },
  { key: "date", label: "ECM Date" },
  { key: "preEcm", label: "Pre ECM" },
  { key: "projects", label: "Projects" },
  { key: "decisions", label: "Cleared · Deferred" },
  { key: "sne", label: "SNE" },
  { key: "posts", label: "Posts" },
  { key: "recurringCost", label: "Recurring cost (Rs M)" },
];

const EcmSummary = () => {
  const [rows, setRows] = useState<EcmSummaryRow[]>();

  useEffect(() => {
    getEcmSummary().then(setRows);
  }, []);

  const download = () =>
    exportDataToExcelNew(
      (rows ?? []).map((r, i) => ({
        sr: i + 1,
        ecm: `${r.name} (${r.number})`,
        date: formatDay(r.date),
        preEcm: r.preEcm ?? "",
        projects: r.projects,
        decisions: `${r.cleared} · ${r.deferred}`,
        sne: r.sne,
        posts: r.posts,
        recurringCost: r.recurringCost,
      })),
      COLUMNS,
      "ECM Summary.xlsx",
    );

  return (
    <div className={styles.page}>
      <PageHead
        icon={<ChartColumn size={30} />}
        title="ECM Summary"
        subtitle="Every Cleared ECM with its projects, decisions, SNE, posts and recurring cost. Open an ECM to see its projects."
        back={{ href: ECM_PATHS.hub, label: "Back to ECMs" }}
        crumbs={[{ href: "/dashboard", label: "Evaluation" }, { href: ECM_PATHS.hub, label: "ECMs" }, { label: "ECM Summary" }]}
        actions={
          <>
            <Link href={ECM_PATHS.master} className={styles.btn}>
              <Table2 size={18} /> ECM Master Table
            </Link>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={download} disabled={!rows?.length}>
              <Download size={18} /> Download Excel
            </button>
          </>
        }
      />

      <div className={styles.card}>
        <div className={styles.tableHead}>
          <h2>ECMs</h2>
          <span>{rows?.length ?? 0} Cleared</span>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Sr #</th>
                <th>ECM</th>
                <th>ECM Date</th>
                <th>Pre ECM</th>
                <th>Projects</th>
                <th>Cleared · Deferred</th>
                <th>SNE</th>
                <th>Posts</th>
                <th>Recurring cost</th>
              </tr>
            </thead>
            <tbody>
              {!rows || rows.length === 0 ? (
                <tr className={styles.emptyRow}>
                  <td colSpan={9}>
                    <b>No Cleared ECM yet</b>
                    An ECM shows here once it is marked Cleared with its Minutes of Meeting.
                  </td>
                </tr>
              ) : (
                rows.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td>
                      <b>{r.name}</b>
                      <br />
                      <span className={styles.number}>{r.number}</span>
                    </td>
                    <td>{formatDay(r.date)}</td>
                    <td>{r.preEcm ?? "–"}</td>
                    <td>{r.projects}</td>
                    <td>
                      {r.cleared} · {r.deferred}
                    </td>
                    <td>{r.sne}</td>
                    <td>{r.posts}</td>
                    <td>{r.recurringCost}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EcmSummary;
