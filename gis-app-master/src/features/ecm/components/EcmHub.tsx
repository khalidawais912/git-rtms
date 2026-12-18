"use client";
import { CalendarDays, ChartColumn, ChevronRight, Table2, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ECM_PATHS } from "../constants";
import { EcmKind, EcmListId } from "../enums";
import { getEcmMeetings, getEcmWaitingProjects } from "../services";
import styles from "./Ecm.module.css";
import PageHead from "./PageHead";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const EcmHub = () => {
  const [counts, setCounts] = useState({ pre: 0, ecm: 0, preWaiting: 0, ecmWaiting: 0 });

  useEffect(() => {
    let live = true;
    Promise.all([
      getEcmMeetings(EcmKind.Pre),
      getEcmMeetings(EcmKind.Ecm),
      getEcmWaitingProjects(EcmKind.Pre),
      getEcmWaitingProjects(EcmKind.Ecm),
    ]).then(([pre, ecm, preWaiting, ecmWaiting]) => {
      if (live) setCounts({ pre: pre.length, ecm: ecm.length, preWaiting: preWaiting.length, ecmWaiting: ecmWaiting.length });
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <div className={styles.page}>
      <PageHead
        icon={<Users size={30} />}
        title="ECMs"
        subtitle="The upcoming Pre ECMs and ECMs with their projects, and the summary of every ECM."
        back={{ href: "/dashboard", label: "Back to Dashboard" }}
        crumbs={[{ href: "/dashboard", label: "Evaluation" }, { label: "ECMs" }]}
        actions={
          <>
            <Link href={ECM_PATHS.preMaster} className={styles.btn}>
              <Table2 size={18} /> Pre ECM Master Table
            </Link>
            <Link href={ECM_PATHS.master} className={styles.btn}>
              <Table2 size={18} /> ECM Master Table
            </Link>
          </>
        }
      />

      <div className={styles.hubGrid}>
        <Link href={ECM_PATHS.list(EcmListId.PreUpcoming)} className={styles.bigTile}>
          <span className={styles.tileIcon}>
            <CalendarDays size={26} />
          </span>
          <span className={styles.tileGo} aria-hidden="true">
            <ChevronRight size={20} />
          </span>
          <span className={styles.tileCount}>
            <b>{counts.pre}</b>
            <span>Pre ECMs</span>
          </span>
          <h2>Upcoming Pre ECM</h2>
          <p>{plural(counts.preWaiting, "project")} waiting to be added</p>
        </Link>
        <Link href={ECM_PATHS.list(EcmListId.Upcoming)} className={styles.bigTile} data-shade="dark">
          <span className={styles.tileIcon}>
            <CalendarDays size={26} />
          </span>
          <span className={styles.tileGo} aria-hidden="true">
            <ChevronRight size={20} />
          </span>
          <span className={styles.tileCount}>
            <b>{counts.ecm}</b>
            <span>ECMs</span>
          </span>
          <h2>Upcoming ECM</h2>
          <p>{plural(counts.ecmWaiting, "project")} waiting to be added</p>
        </Link>
      </div>

      <Link href={ECM_PATHS.summary} className={`${styles.bigTile} ${styles.wideTile}`} data-shade="dark">
        <span className={styles.tileIcon}>
          <ChartColumn size={26} />
        </span>
        <span className={styles.tileCount}>
          <b>{counts.ecm}</b>
          <span>ECMs</span>
        </span>
        <span>
          <h2>ECM Summary</h2>
          <p>All ECMs in the Master Table</p>
        </span>
        <span className={styles.tileGo} aria-hidden="true">
          <ChevronRight size={20} />
        </span>
      </Link>
    </div>
  );
};

export default EcmHub;
