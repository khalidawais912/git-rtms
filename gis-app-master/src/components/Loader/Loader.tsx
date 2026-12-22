"use client";
import styles from "@/components/AppLoader/AppLoader.module.css";
import { stepMessage } from "@/components/AppLoader/AppLoader";
import LoaderLogo from "@/components/AppLoader/LoaderLogo";
import { holdAppLoader, isAppLoaderVisible, subscribeAppLoaderVisible } from "@/components/AppLoader/loaderStore";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

interface Props {
  variant?: "page" | "inline";
}

const CAP = 90;

const InlineLoader = () => {
  const [progress, setProgress] = useState(0);
  const p = useRef(0);
  const covered = useSyncExternalStore(subscribeAppLoaderVisible, isAppLoaderVisible, () => true);

  useEffect(() => {
    let frame: number;
    const step = () => {
      p.current = Math.min(CAP, p.current + Math.max(0.15, (CAP - p.current) * 0.03));
      setProgress(p.current);
      if (p.current < CAP) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className={styles.inline} role="status" aria-live="polite" style={covered ? { visibility: "hidden" } : undefined}>
      <div className={styles.box}>
        <LoaderLogo progress={progress} className={styles.smallLogo} />
        <div className={styles.pct}>
          {Math.round(progress)}
          <small>%</small>
        </div>
        <div className={styles.bar}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className={styles.msg}>{stepMessage(progress)}</div>
      </div>
    </div>
  );
};

const PageLoader = () => {
  useEffect(() => holdAppLoader(), []);
  return null;
};

const Loader = ({ variant = "inline" }: Props) =>
  variant === "page" ? <PageLoader /> : <InlineLoader />;

export default Loader;
