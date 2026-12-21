"use client";
import { X } from "lucide-react";
import { FormEvent, useEffect } from "react";
import { EcmModalProps } from "../types";
import styles from "./Ecm.module.css";

const Modal = ({ title, subtitle, icon, wide = true, onClose, onSubmit, footer, children }: EcmModalProps) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <form className={`${styles.dialog} ${wide ? "" : styles.small}`} role="dialog" aria-modal="true" aria-label={title} onSubmit={submit} noValidate>
        <div className={styles.dialogHead}>
          <span className={styles.pageIcon} aria-hidden="true">
            {icon}
          </span>
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className={styles.dialogBody}>{children}</div>
        {footer && <div className={styles.dialogFoot}>{footer}</div>}
      </form>
    </>
  );
};

export default Modal;
