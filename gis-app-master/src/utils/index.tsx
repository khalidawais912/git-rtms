export const getFormattedDate = (
  dateInput: string | Date,
): string => {
  let date: Date | null = null;

  if (typeof dateInput === "string") {
    if (dateInput.includes("-")) {
      const parts = dateInput.split("-");
      if (parts.length === 3) {
        const [first, second, third] = parts.map((part) => parseInt(part, 10));

        if (dateInput.match(/^\d{4}-\d{2}-\d{2}$/)) {
          date = new Date(first, second - 1, third);
        } else if (third > 31) {
          date = new Date(third, second - 1, first);
        } else {
          date = new Date(third, first - 1, second);
        }
      }
    }
  } else if (dateInput instanceof Date) {
    date = dateInput;
  }

  if (!date || isNaN(date.getTime())) {
    return "Invalid Date";
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
};

interface NamedRecord {
  id: number;
  name?: string;
  userName?: string;
  regNumber?: string;
  driverName?: string;
}

export const getName = (id: number, data: NamedRecord[]) => {
  const record = data.find((item) => item.id === id);
  if (record?.name) return record?.name;
  if (record?.userName) return record?.userName;
  if (record?.regNumber) return record?.regNumber;
  if (record?.driverName) return record?.driverName;
};

export function formatDateTime(dateTimeString: string, formatType: string) {
  const date = new Date(dateTimeString);

  if (formatType === "time") {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } else if (formatType === "date") {
    return date
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "2-digit",
      })
      .toUpperCase()
      .replace(/\//g, "-");
  } else {
    throw new Error("Invalid format type. Use 'time' or 'date'.");
  }
}

export const devMap = true;

export function formatHHLStringDate(inputDate: string): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const [year, month, day] = inputDate.split("-");

  const formattedDate = `${parseInt(day)}-${
    months[parseInt(month) - 1]
  }-${year}`;

  return formattedDate;
}

import jsPDF from "jspdf";
import autoTable, { CellInput, RowInput } from "jspdf-autotable";

type WithLastTable = jsPDF & { lastAutoTable: { finalY: number } };

const renameMap: Record<string, string> = {
  id: "GS No.",
  fileGenrated: "REPORT GENERATED",
  visitStartDate: "DATE RANGE",
};

export const formatKeyName = (key: string): string => {
  return renameMap[key] || key.replace(/([A-Z])/g, " $1").toUpperCase();
};

export const exportToPDF = (
  columns: { header: string; dataKey: string }[],
  tableRows: unknown[],
  selectedDate: Date,
  label: string,
) => {
  const doc = new jsPDF("landscape");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  const titleText = label;
  const pageWidth = doc.internal.pageSize.width;
  const textWidth = doc.getTextWidth(titleText);
  const xPosition = (pageWidth - textWidth) / 2;
  doc.text(titleText, xPosition, 10);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  doc.autoTable({
    columns,
    body: tableRows as RowInput[],
    theme: "grid",

    headStyles: {
      fillColor: [12, 140, 233],
      fontSize: 10,
      fontStyle: "bold",
      halign: "center",
      valign: "middle",

      textColor: [255, 255, 255],
      lineWidth: 0.2,
      lineColor: [255, 255, 255],
    },
    styles: {
      fontSize: 8,
      halign: "left",
      valign: "middle",
    },
  });

  doc.save(`${label}.pdf`);
};

export const exportToPDFNew = (
  columns: { header: string; dataKey: string }[],
  tableRows: unknown[],
  selectedDate: Date,
  label: string,
) => {
  const doc = new jsPDF("landscape");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  const titleText = `${label}`;
  const pageWidth = doc.internal.pageSize.width;
  const margin = 20;
  const wrappedTitle = doc.splitTextToSize(titleText, pageWidth - margin * 2);

  wrappedTitle.forEach((line: string, i: number) => {
    const textWidth = doc.getTextWidth(line);
    const xPosition = (pageWidth - textWidth) / 2;
    doc.text(line, xPosition, 15 + i * 8);
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(16);

  doc.autoTable({
    columns,
    body: tableRows as RowInput[],
    theme: "grid",
    startY: 25 + (wrappedTitle.length - 1) * 8,

    headStyles: {
      fillColor: [12, 140, 233],
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: "bold",
      halign: "center",
      valign: "middle",
      lineWidth: 0.5,
      lineColor: [200, 200, 200],
    },

    styles: {
      fontSize: 9,
      cellPadding: 3,
      halign: "left",
      valign: "middle",
      lineWidth: 0.5,
      lineColor: [220, 220, 220],
    },

    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },

    footStyles: {
      fillColor: [230, 230, 230],
      textColor: [0, 0, 0],
      fontStyle: "bold",
    },

  });

  doc.save(`${label}.pdf`);
};

export const addDayToFormattedDate = (formattedDate: string): string => {
  const [day, month, year] = formattedDate.split("-");
  const dateString = `${month}-${day}-${year}`;

  const date = new Date(dateString);

  const weekday = date.toLocaleDateString("en-GB", { weekday: "short" });

  const monthName = date.toLocaleDateString("en-GB", { month: "short" });

  return `${weekday}-${day}-${monthName}-${year}`;
};

export const getTimeLeft = (deadline: string): string => {
  const now = new Date();
  const targetDate = new Date(deadline);
  const diffInMs = targetDate.getTime() - now.getTime();

  const isDelayed = diffInMs < 0;
  const absDiffInMs = Math.abs(diffInMs);

  const minutes = Math.floor(absDiffInMs / (1000 * 60));
  const hours = Math.floor(absDiffInMs / (1000 * 60 * 60));
  const days = Math.floor(absDiffInMs / (1000 * 60 * 60 * 24));
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (years > 0) {
    return `${years} ${years === 1 ? "Year" : "Years"} ${
      isDelayed ? "-Delayed" : "Left"
    }`;
  }
  if (months > 0) {
    return `${months} ${months === 1 ? "Month" : "Months"} ${
      isDelayed ? "-Delayed" : "Left"
    }`;
  }
  if (days > 0) {
    return `${days} ${days === 1 ? "Day" : "Days"} ${
      isDelayed ? "-Delayed" : "Left"
    }`;
  }
  if (hours > 0) {
    return `${hours} ${hours === 1 ? "Hour" : "Hours"} ${
      isDelayed ? "-Delayed" : "Left"
    }`;
  }
  if (minutes > 0) {
    return `${minutes} ${minutes === 1 ? "Minute" : "Minutes"} ${
      isDelayed ? "-Delayed" : "Left"
    }`;
  }
  return "No Delay or Time Left";
};

export const getDaysAgo = (targetDate: string) => {
  const today = new Date();
  const givenDate = new Date(targetDate);

  const differenceInTime = today.getTime() - givenDate.getTime();

  const differenceInDays = Math.floor(differenceInTime / (1000 * 60 * 60 * 24));

  if (differenceInDays === 0) {
    return "Today";
  } else if (differenceInDays === 1) {
    return "Yesterday";
  } else {
    return `${differenceInDays} Days ago`;
  }
};

export const getTimeAgo = (targetDate: string) => {
  const now = new Date();
  const past = new Date(targetDate);
  const diffInMs = now.getTime() - past.getTime();

  const seconds = Math.floor(diffInMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";
  if (minutes === 1) return "1 minute ago";
  if (minutes < 60) return `${minutes} minutes ago`;
  if (hours === 1) return "1 hour ago";
  if (hours < 24) return `${hours} hours ago`;
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
};

export function formatAmountWithCommas(
  amount: number,
  decimals: number = 3,
): string {
  if (isNaN(amount) && !amount) {
    throw new Error("Invalid amount. Please provide a valid number.");
  }

  const fixedAmount = amount?.toFixed(decimals);

  const [integerPart, decimalPart] = fixedAmount?.split(".");

  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return decimalPart ? `${formattedInteger}.${decimalPart}` : formattedInteger;
}

export const renderTinyMCEData = (info?: string | null) => {
  if (info) {
    return <div dangerouslySetInnerHTML={{ __html: info }} />;
  }
  return null;
};
export const triggerEscapeKeyPress = () => {
  if (typeof window === "undefined") return;
  const escapeEvent = new KeyboardEvent("keydown", {
    key: "Escape",
    keyCode: 27,
    code: "Escape",
    bubbles: true,
    cancelable: true,
  });
  document.dispatchEvent(escapeEvent);
};


export function addSpaceToCamelCase(text: string) {
  return text.replace(/([a-z])([A-Z])/g, "$1 $2");
}

import * as XLSX from "xlsx";
import { OptionType } from "@/components/types";
import { PdfColumn } from "./types";

interface ReportAnalysisRow {
  rowLabels: string;
  groups?: ReportAnalysisRow[];
  subGroups?: ReportAnalysisRow[];
  [key: string]: unknown;
}

export const downloadReportAnalysisToExcel = (
  data: Record<string, ReportAnalysisRow[]>,
  filename: string = "Report.xlsx",
) => {
  const flattenData = (items: ReportAnalysisRow[], parentLabels: string[] = []) => {
    const rows: Record<string, unknown>[] = [];
    items.forEach((item) => {
      const { groups, subGroups, ...rest } = item;
      const row = {
        ...rest,
        rowLabels: [...parentLabels, item.rowLabels].join(" > "),
      };

      rows.push(row);

      if (groups) {
        rows.push(...flattenData(groups, [...parentLabels, item.rowLabels]));
      }

      if (subGroups) {
        rows.push(...flattenData(subGroups, [...parentLabels, item.rowLabels]));
      }
    });
    return rows;
  };

  const sheets: { [key: string]: XLSX.WorkSheet } = {};
  for (const [sheetName, dataset] of Object.entries(data)) {
    const flattened = flattenData(dataset);
    sheets[sheetName] = XLSX.utils.json_to_sheet(flattened);
  }

  const workbook = XLSX.utils.book_new();
  Object.entries(sheets).forEach(([sheetName, worksheet]) => {
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  });

  XLSX.writeFile(workbook, filename);
};

export const createdMessage = "Created Successfully";
export const updatedMessage = "Updated Successfully";
export const deleteMessage = "Deleted Successfully";

export const displayStatusText = (statusId: number) => {
  return statusId === 0
    ? "SCHEDULED"
    : statusId === 1
      ? "COMPLETED"
      : statusId === 2
        ? "CANCELLED"
        : statusId === 3
          ? "SUBMITTED"
          : statusId === 4
            ? "APPROVED"
            : statusId === 5
              ? "REFERBACK"
              : statusId === 6
                ? "ISSUED"
                : "";
};
export function hexToRgba(hex: string, alpha: number = 1): string {
  hex = hex.replace(/^#/, "");

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  }

  if (hex.length !== 6) {
    throw new Error("Invalid hex color.");
  }

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getBGColor(
  status: string | null,
  requireColorCode: boolean,
): string {
  return status === "EVALUATION" && !requireColorCode
    ? "bg-color-evaluation-dark-blue"
    : status === "EVALUATION" && requireColorCode
      ? "#2377b6"
      : status === null && !requireColorCode
        ? "bg-color-sea-blue"
        : status === null && requireColorCode
          ? "#0c8ce9"
          : "";
}

export function getColor(
  status: string | null,
  requireColorCode: boolean,
): string {
  return status === "EVALUATION" && !requireColorCode
    ? "color-evaluation-dark-blue"
    : status === "EVALUATION" && requireColorCode
      ? "#2377b6"
      : status === null && !requireColorCode
        ? "color-sea-blue"
        : status === null && requireColorCode
          ? "#0c8ce9"
          : "";
}

export const allPagesPath = [
  "/dashboard",
  "/department-dashboard-summary",
  "/vehicle-tracking",
  "/staff-tracking",
  "/sectors",
  "/projects",
  "/super-group",
  "/attribute-groups",
  "/attributes",
  "/users",
  "/roles",
  "/rights",
  "/vehicles",
  "/drivers",
  "/visits",
  "/user-projects",
  "/visits-scheduled",
  "/visit-plans",
  "/visits-new",
  "/dashboard-director",
  "/dashboard-deputy-director",
  "/dashboard-dg",
  "/dashboard-officer",
  "/dashboard-it",
  "/dashboard-to",
  "/project-details-dashboard",
  "/project-details-dashboard/:path*",
  "/feedback",
  "/dashboard-attendance",
  "/dashboard-attendance/:path*",
  "/report-history",
  "/departments",
  "/report-analysis",
  "/report-analysis/list",
  "/new-visit-plan",
  "/process",
  "/projects-live-view/:path*",
  "/charts",
  "/pc-iv-report-history/:path",
  "/director-reports",
  "/project-document-names",
  "/document-categories",
  "/add-agencies",
  "/pc-v",
  "/proformas",
  "/pc-iv-review/:path",
  "/pc-iv-attached-review/:path",
  "/pc-iv-referback-review/:path",
];

export const toLocalDateString = (date: Date | string | null): string => {
  if (!date) return "";

  const d = date instanceof Date ? date : new Date(date);

  if (isNaN(d.getTime())) return "";

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const fromLocalDateString = (dateString: string): Date | null => {
  if (!dateString || !isValidDate(dateString)) return null;

  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day, 0, 0, 0, 0);
};

export const isoToLocalDateString = (isoString: string): string => {
  if (!isoString) return "";

  const date = new Date(isoString);
  return toLocalDateString(date);
};

export const isValidDate = (dateString: string): boolean => {
  if (!dateString) return false;

  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;

  const date = new Date(dateString);
  return !isNaN(date.getTime());
};
export const exportDataToPDF = (
  columns: PdfColumn[],
  rows: Record<string, unknown>[],
  filename: string,
  orientation: "portrait" | "landscape" = "portrait",
) => {
  const doc = new jsPDF({ orientation });

  doc.setFontSize(14);
  doc.text(filename.replace(".pdf", ""), 14, 15);

  autoTable(doc, {
    startY: 25,
    head: [columns.map((c) => c.label)],
    body: rows.map((row) => columns.map((c) => row[c.value] as CellInput)),
    styles: { fontSize: 10 },
    headStyles: { fillColor: [19, 66, 115] },
  });

  doc.save(filename);
};

export function getInitials(name: string): string {
  return name
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export const booleanOptions: OptionType[] = [
  { label: "True", value: "true" },
  { label: "False", value: "false" },
];

export const exportDataToPDFNEW = (
  headers: string[],
  rows: Record<string, unknown>[],
  filename: string,
  beforeTable?: {
    headers: string[];
    rows: Record<string, unknown>[];
  },
  afterTable?: {
    headers: string[];
    rows: Record<string, unknown>[];
  },
  orientation: "portrait" | "landscape" = "portrait",
) => {
  const doc = new jsPDF({ orientation });

  doc.setFontSize(14);
  doc.text(filename.replace(".pdf", ""), 14, 15);

  let currentY = 25;

  if (beforeTable) {
    autoTable(doc, {
      startY: currentY,
      head: [beforeTable.headers],
      body: beforeTable.rows.map((row) =>
        beforeTable.headers.map((h) => row[h] as CellInput),
      ),
      didParseCell: (data) => {
        if (data.column.index === 0) {
          data.cell.styles.fontStyle = "bold";
        }
      },
    });

    currentY = (doc as WithLastTable).lastAutoTable.finalY + 10;
  }

  autoTable(doc, {
    startY: currentY,
    head: [headers],
    body: rows.map((row) => headers.map((h) => row[h] as CellInput)),
    styles: { fontSize: 10 },
    headStyles: { fillColor: [65, 105, 225] },

    didParseCell: (data) => {
      const row = data.row.raw as string[];

      if (row?.[0] === "TOTAL") {
        data.cell.styles.fontStyle = "bold";
      }
    },
  });

  currentY = (doc as WithLastTable).lastAutoTable.finalY + 10;

  if (afterTable) {
    autoTable(doc, {
      startY: currentY,
      head: [afterTable.headers],
      body: afterTable.rows.map((row) => afterTable.headers.map((h) => row[h] as CellInput)),
      didParseCell: (data) => {
        if (data.column.index === 0) {
          data.cell.styles.fontStyle = "bold";
        }
      },
    });
  }

  doc.save(filename);
};

export const getSpiStatus = (spi: number) => {
  if (spi > 1) {
    return {
      message: "No Time Overrun",
      label: "SPI > 1",
      color: "#32b334",
    };
  }

  if (spi < 1) {
    return {
      message: "Time Overrun",
      label: "SPI < 1",
      color: "#A61C1C",
    };
  }

  return {
    message: "On Time",
    label: "SPI = 1",
    color: "#e8c00f",
  };
};

export const getCpiStatus = (cpi: number) => {
  if (cpi > 1) {
    return {
      message: "No Cost Overrun",
      label: "CPI > 1",
      color: "#32b334",
    };
  }

  if (cpi < 1) {
    return {
      message: "Cost Overrun",
      label: "CPI < 1",
      color: "#A61C1C",
    };
  }

  return {
    message: "On Cost",
    label: "CPI = 1",
    color: "#e8c00f",
  };
};

export const backendFileUrl = (path?: string | null) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path
    .replace(/\\/g, "/")
    .replace(/^\/*/, "/")
    .replace(/^\/UserImages\//i, "/upload/UserImages/");
  return `${process.env.NEXT_PUBLIC_BACKEND_API ?? ""}${clean}`;
};
