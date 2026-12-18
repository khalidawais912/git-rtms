"use client";
import { X } from "lucide-react";
import { KeyboardEvent, MouseEvent, useEffect, useRef, useState } from "react";
import { PopupMotion } from "../enums";
import { CardProps } from "../types";
import styles from "./ProjectLiveView.module.css";

const CLOSE_MS = 300;

const Card = ({ name, title, className = "", popupWidth = "54rem", popupScale = 1.35, popupMotion = PopupMotion.Zoom, head, centerTitle, children }: CardProps) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.style.setProperty("--zw", popupWidth);
      d.style.setProperty("--zf", `${popupScale}rem`);
      d.showModal?.();
    }
  }, [open, popupWidth, popupScale]);

  const close = () => {
    if (closing) return;
    setClosing(true);
    setTimeout(() => {
      dialog.current?.close?.();
      setOpen(false);
      setClosing(false);
    }, CLOSE_MS);
  };

  const onCardClick = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a, video, [data-stop]")) return;
    setOpen(true);
  };

  const onDialogKey = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    close();
  };

  const titleNode = (big: boolean) => (
    <h2 className={centerTitle ? styles.center : undefined}>
      {big ? title : (
        <button type="button" onClick={() => setOpen(true)}>
          {title}
        </button>
      )}
    </h2>
  );

  const body = (big: boolean) => (
    <>
      {head ? head(big) : <div className={centerTitle ? styles.center : styles.cardHead}>{titleNode(big)}</div>}
      {children(big)}
    </>
  );

  return (
    <>
      <section className={`${styles.card} ${className}`} aria-label={name} onClick={onCardClick} data-zoom>
        {head ? (
          <>
            {head(false)}
            {children(false)}
          </>
        ) : (
          body(false)
        )}
      </section>
      <dialog
        ref={dialog}
        className={styles.popup}
        data-motion={popupMotion}
        data-closing={closing || undefined}
        aria-label={name}
        onKeyDown={onDialogKey}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => e.target === dialog.current && close()}
      >
        <button type="button" className={styles.popupClose} onClick={close} aria-label="Close">
          <X size={18} />
        </button>
        {open && <section className={`${styles.card} ${className}`}>{body(true)}</section>}
      </dialog>
    </>
  );
};

export default Card;
