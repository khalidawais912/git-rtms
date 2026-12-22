"use client";
import { inter } from "@/styles/fonts";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./AppLoader.module.css";
import LoaderLogo from "./LoaderLogo";
import {
  beginRequestSession,
  endRequestSession,
  getPendingLoads,
  getRequestState,
  setAppLoaderVisible,
  subscribeAppLoader,
} from "./loaderStore";

const STEPS: [number, string][] = [
  [0, "Connecting to RTMES…"],
  [30, "Loading projects & visits…"],
  [65, "Preparing map & reports…"],
  [100, "Ready"],
];

const MIN_MS = 900;
const MAX_MS = 30000;
const QUIET_MS = 400;
const PAGE_SHARE = 30;
const CAP = 90;

export const stepMessage = (p: number) => STEPS.filter((s) => p >= s[0]).pop()![1];

const AppLoader = () => {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState<string | null>(null);
  const [counts, setCounts] = useState<[number, number] | null>(null);

  const p = useRef(0);
  const frame = useRef<number>();
  const ready = useRef(false);
  const started = useRef(0);
  const shown = useRef(true);
  const lastPath = useRef(pathname);

  useEffect(() => setAppLoaderVisible(visible), [visible]);

  const run = useCallback(() => {
    cancelAnimationFrame(frame.current!);
    const step = (now: number) => {
      const t = now - started.current;
      const api = getRequestState();
      const quiet = api.inFlight === 0 && now - api.lastActivity >= QUIET_MS;
      const finish =
        getPendingLoads() === 0 && ((ready.current && quiet && t > MIN_MS) || t > MAX_MS);
      const goal = finish
        ? 100
        : api.started > 0
          ? PAGE_SHARE + ((CAP - PAGE_SHARE) * api.finished) / api.started
          : PAGE_SHARE;
      if (p.current < goal) {
        p.current = Math.min(goal, p.current + Math.max(0.4, (goal - p.current) * 0.08));
        setProgress(p.current);
      }
      setCounts((prev) =>
        api.started === 0
          ? null
          : prev && prev[0] === api.finished && prev[1] === api.started
            ? prev
            : [api.finished, api.started],
      );
      if (p.current >= 100) {
        setTimeout(() => {
          const waitingForApi =
            getRequestState().inFlight > 0 && performance.now() - started.current < MAX_MS;
          if (getPendingLoads() > 0 || waitingForApi) {
            p.current = CAP;
            run();
            return;
          }
          shown.current = false;
          endRequestSession();
          setVisible(false);
          document.body.classList.remove("app-loading");
        }, 260);
        return;
      }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  const start = useCallback(
    (message: string | null, isReady: boolean) => {
      p.current = 0;
      ready.current = isReady;
      started.current = performance.now();
      shown.current = true;
      beginRequestSession();
      setCounts(null);
      setProgress(0);
      setLabel(message);
      setVisible(true);
      document.body.classList.add("app-loading");
      run();
    },
    [run],
  );

  useEffect(() => {
    start(null, document.readyState === "complete");
    const onLoad = () => (ready.current = true);
    window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.removeEventListener("load", onLoad);
      cancelAnimationFrame(frame.current!);
    };
  }, [start]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest("a");
      if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      const name = (a.textContent || "").trim();
      start(name && name.length <= 40 ? `Opening ${name}…` : "Opening…", false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [start]);

  useEffect(
    () =>
      subscribeAppLoader((pending) => {
        if (pending > 0 && !shown.current) start(null, true);
        else if (pending > 0 && p.current >= 100) {
          p.current = CAP;
          run();
        }
      }),
    [start, run],
  );

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    ready.current = true;
  }, [pathname]);

  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted && getPendingLoads() === 0) {
        shown.current = false;
        setVisible(false);
        document.body.classList.remove("app-loading");
      }
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  return (
    <div
      className={`${styles.loader} ${visible ? "" : styles.hide} ${inter.className}`}
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
    >
      <div className={styles.box}>
        <LoaderLogo progress={progress} className={styles.logo} />
        <div className={styles.title}>RTMES</div>
        <div className={styles.pct}>
          {Math.round(progress)}
          <small>%</small>
        </div>
        <div className={styles.bar}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className={styles.msg}>
          {label ?? stepMessage(progress)}
          {counts && progress < 100 && (
            <span className={styles.count}>
              {" "}
              · Data {counts[0]}/{counts[1]}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppLoader;
