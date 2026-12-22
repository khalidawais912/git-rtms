"use client";
import { backendFileUrl } from "@/utils";
import { FileText } from "lucide-react";
import { PreEcmFormFile } from "../types";
import { formatBytes } from "../utils";
import styles from "./Ecm.module.css";

const FormFileCard = ({ title, file }: { title: string; file?: PreEcmFormFile }) =>
  file ? (
    <a className={styles.docCard} href={backendFileUrl(file.path)} target="_blank" rel="noreferrer" title={file.name}>
      <span className={styles.docIcon} data-ext={file.extension.toLowerCase()}>
        <FileText size={18} />
        <small>{file.extension || "FILE"}</small>
      </span>
      <span className={styles.docText}>
        <b>{title}</b>
        <small>{[file.extension, file.sizeBytes ? formatBytes(file.sizeBytes) : ""].filter(Boolean).join(" · ")}</small>
      </span>
      <span className={styles.docView}>View</span>
    </a>
  ) : (
    <span className={styles.docCard} data-empty="true">
      <span className={styles.docIcon}>
        <FileText size={18} />
      </span>
      <span className={styles.docText}>
        <b>{title}</b>
        <small>Not uploaded yet</small>
      </span>
    </span>
  );

export default FormFileCard;
