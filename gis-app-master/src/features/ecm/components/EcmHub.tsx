"use client";
import { CalendarDays, ChartColumn, ChevronRight, Table2, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DASHBOARD_PATH, ECM_PATHS } from "../constants";
import { EcmKind, EcmListId, EcmRole } from "../enums";
import { useEcmRole } from "../hooks";
import { getEcmEligible, getEcmMeetings } from "../services";
import { EcmList, EcmProject } from "../types";
import { plural } from "../utils";
import styles from "./Ecm.module.css";
import PageHead from "./PageHead";

const NO_LIST: EcmList = { rows: [] };
const NO_PROJECTS: EcmProject[] = [];

const EcmHub = () => {
  const role = useEcmRole();
  const [counts, setCounts] = useState({ pre: 0, ecm: 0, preWaiting: 0, ecmWaiting: 0 });

  useEffect(() => {
    if (!role) return;
    let live = true;
    const dd = role === EcmRole.Dd;
    Promise.all([
      getEcmMeetings(EcmKind.Pre, role).catch(() => NO_LIST),
      getEcmMeetings(EcmKind.Ecm, role).catch(() => NO_LIST),
      dd ? getEcmEligible(EcmKind.Pre).catch(() => NO_PROJECTS) : NO_PROJECTS,
      dd ? getEcmEligible(EcmKind.Ecm).catch(() => NO_PROJECTS) : NO_PROJECTS,
    ]).then(([pre, ecm, preWaiting, ecmWaiting]) => {
      if (live) setCounts({ pre: pre.rows.length, ecm: ecm.rows.length, preWaiting: preWaiting.length, ecmWaiting: ecmWaiting.length });
    });
    return () => {
      live = false;
    };
  }, [role]);

  return (
    <div className={styles.page}>
      <PageHead
        icon={<Users size={30} />}
        title="ECMs"
        subtitle="The upcoming Pre ECMs and ECMs with their projects, and the summary of every ECM."
        back={{ href: DASHBOARD_PATH, label: "Back to Dashboard" }}
        crumbs={[{ href: DASHBOARD_PATH, label: "Evaluation" }, { label: "ECMs" }]}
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
          <p>{role === EcmRole.Dd ? `${plural(counts.preWaiting, "project")} waiting to be added` : "Open to see the meetings and projects"}</p>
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
          <p>{role === EcmRole.Dd ? `${plural(counts.ecmWaiting, "project")} waiting to be added` : "Open to see the meetings and projects"}</p>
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
