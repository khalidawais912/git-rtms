"use client";
import Loader from "@/components/Loader/Loader";
import styles from "@/features/proformas/components/Proformas.module.css";
import { formatDate, formatTime } from "@/features/proformas/utils";
import useUserInfo from "@/hooks/useUserInfo";
import { exportDataToExcelNew } from "@/utils/exportToExcel";
import { ArrowLeft, Briefcase, Building2, Calendar, Clock, Download, FilePenLine, Layers, MapPin, Search, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DEFAULT_METHODOLOGY_TAB, METHODOLOGY_TABS } from "../constants";
import { MethodologyDrawerMode, MethodologyStatus } from "../enums";
import { getMethodologies, methodologyErrorCode, methodologyErrorText } from "../services";
import { MethodologyList as ListData, MethodologyListProps, MethodologyRow } from "../types";
import { isWithUser, matchesMethodology, methodologyCount } from "../utils";
import MethodologyDrawer from "./MethodologyDrawer";

const MethodologyList = ({ initialTab = DEFAULT_METHODOLOGY_TAB }: MethodologyListProps) => {
  const router = useRouter();
  const { userId } = useUserInfo();
  const [tab, setTab] = useState(initialTab);
  const [search, setSearch] = useState("");
  const [data, setData] = useState<ListData>();
  const [error, setError] = useState("");
  const [open, setOpen] = useState<{ row: MethodologyRow; mode: MethodologyDrawerMode }>();
  const [openNext, setOpenNext] = useState(true);

  const load = useCallback(async () => {
    setError("");
    try {
      setData(await getMethodologies(tab));
    } catch (err) {
      if (methodologyErrorCode(err) === 401) router.push("/login");
      setData((d) => d ?? { rows: [], counts: {} });
      setError(methodologyErrorText(err));
    }
  }, [tab, router]);

  useEffect(() => {
    setData(undefined);
    load();
  }, [load]);

  useEffect(() => {
    router.replace(`/methodology?tab=${tab}`, { scroll: false });
  }, [tab, router]);

  const shown = useMemo(() => (data?.rows ?? []).filter((r) => matchesMethodology(r, search)), [data, search]);

  useEffect(() => {
    if (!openNext || !data || !userId || open) return;
    setOpenNext(false);
    const next = data.rows.find((r) => isWithUser(r, userId));
    if (next) setOpen({ row: next, mode: MethodologyDrawerMode.Act });
  }, [openNext, data, userId, open]);

  const closeDrawer = useCallback(() => setOpen(undefined), []);

  const onActed = () => {
    setOpen(undefined);
    setOpenNext(true);
    load();
  };

  const download = () =>
    exportDataToExcelNew(
      shown.map((r, i) => ({
        sr: i + 1,
        gsNo: r.gsNo,
        project: r.projectName,
        officer: r.createdBy ? `${r.createdBy.name}${r.createdBy.designation ? ` (${r.createdBy.designation})` : ""}` : "",
        submitted: formatDate(r.submittedAt),
        status: r.statusName,
      })),
      [
        { key: "sr", label: "Sr #" },
        { key: "gsNo", label: "GS No." },
        { key: "project", label: "Project" },
        { key: "officer", label: "Officer" },
        { key: "submitted", label: "Submitted Date" },
        { key: "status", label: "Status" },
      ],
      `Methodology ${METHODOLOGY_TABS.find((t) => t.id === tab)?.label ?? ""}.xlsx`,
    );

  return (
    <div className={styles.page} data-type="methodology">
      <div className={styles.head}>
        <Link href="/dashboard" className={styles.btn}>
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>
        <h1>Methodology</h1>
        <span className={styles.count}>{methodologyCount(shown.length)}</span>
        <div className={styles.tools}>
          <label className={styles.search}>
            <Search size={18} />
            <input
              type="search"
              placeholder="Search project, GS No., officer…"
              aria-label="Search the methodologies"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <button type="button" className={styles.btn} onClick={download} disabled={shown.length === 0}>
            <Download size={18} /> Download
          </button>
        </div>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Methodologies by step">
        {METHODOLOGY_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === tab}
            className={`${styles.tab} ${t.id === tab ? styles.tabActive : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            <b>{data?.counts[t.id] ?? (t.id === tab && data ? data.rows.length : "–")}</b>
          </button>
        ))}
      </div>

      {error && <p className={styles.errorBox}>{error}</p>}

      {!data || !userId ? (
        <Loader />
      ) : shown.length === 0 ? (
        <p className={styles.empty}>No methodology in this step.</p>
      ) : (
        <div className={styles.list} role="tabpanel">
          {shown.map((r, i) => {
            const pending = isWithUser(r, userId);
            const issued = r.status === MethodologyStatus.Issued;
            return (
              <article key={r.id} className={`${styles.card} ${pending ? styles.cardAct : ""}`}>
                <div className={styles.cardTop}>
                  <span className={styles.chip}>
                    Sr# <b>{i + 1}</b>
                  </span>
                  <span className={styles.chip}>
                    GS No. <b>{r.gsNo || "–"}</b>
                  </span>
                  <span className={styles.typeTag}>Methodology</span>
                </div>
                <div className={styles.cardBody}>
                  <h3>{r.projectName}</h3>
                  <dl className={styles.facts}>
                    <div>
                      <Users size={18} />
                      <div>
                        <dt>Officer Name</dt>
                        <dd>
                          {r.createdBy?.name ?? "–"}
                          {r.createdBy?.designation && (
                            <>
                              <br />
                              <small>{r.createdBy.designation}</small>
                            </>
                          )}
                        </dd>
                      </div>
                    </div>
                    <div>
                      <Calendar size={18} />
                      <div>
                        <dt>Submitted Date</dt>
                        <dd>
                          {formatDate(r.submittedAt)}
                          <br />
                          <small>{formatTime(r.submittedAt)}</small>
                        </dd>
                      </div>
                    </div>
                    <div>
                      <Clock size={18} />
                      <div>
                        <dt>Status</dt>
                        <dd>
                          <span className={styles.status}>{r.statusName}</span>
                        </dd>
                      </div>
                    </div>
                  </dl>
                  {issued && (r.district || r.sector || r.sponsor || r.executing) && (
                    <dl className={styles.facts}>
                      {[
                        [<MapPin key="d" size={18} />, "District", r.district],
                        [<Layers key="s" size={18} />, "Sector", r.sector],
                        [<Building2 key="p" size={18} />, "Sponsor Department", r.sponsor],
                        [<Briefcase key="e" size={18} />, "Executing Department", r.executing],
                      ].map(([icon, label, value]) => (
                        <div key={label as string}>
                          {icon}
                          <div>
                            <dt>{label}</dt>
                            <dd>{value || "–"}</dd>
                          </div>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
                {pending ? (
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnPrimary}`}
                    onClick={() => setOpen({ row: r, mode: MethodologyDrawerMode.Act })}
                  >
                    <FilePenLine size={18} /> Comment
                  </button>
                ) : (
                  <button type="button" className={styles.btn} onClick={() => setOpen({ row: r, mode: MethodologyDrawerMode.History })}>
                    <Clock size={18} /> View History
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}

      {open && (
        <MethodologyDrawer
          key={`${open.row.id}-${open.mode}`}
          row={open.row}
          mode={open.mode}
          onClose={closeDrawer}
          onActed={onActed}
        />
      )}
    </div>
  );
};

export default MethodologyList;
