import * as XLSX from "xlsx";
import { ExcelColumn } from "./types";

export const exportDataToExcel = (
  data: Record<string, unknown>[],
  headers: string[],
  filename: string
) => {
  const worksheetData = [
    headers,
    ...data.map((row) => headers.map((header) => row[header])),
  ];
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  XLSX.writeFile(workbook, filename);
};

export const exportDataToExcelNew = (
  data: Record<string, unknown>[],
  headers: { key: string; label: string }[],
  filename: string
) => {
  const worksheetData = [
    headers.map((h) => h.label),
    ...data.map((row, rowIndex) => {
      const rowData: unknown[] = [];

      headers.forEach((h) => {
        if (h.key === "srNo") {
          rowData.push(rowIndex + 1);
        } else {
          rowData.push(row[h.key]);
        }
      });

      return rowData;
    }),
  ];
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  XLSX.writeFile(workbook, filename);
};

export const exportToExcelNewOne = <T extends Record<string, unknown>>(
  columns: { header: string; dataKey: keyof T }[],
  tableRows: T[],
  filename: string
) => {
  const worksheetData = [
    columns.map((col) => col.header),
    ...tableRows.map((row) =>
      columns.map((col) => row[col.dataKey] as string | number | boolean | null)
    ),
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};
export const exportDataToExcelDynamicColumn = (
  columns: ExcelColumn[],
  rows: Record<string, unknown>[],
  filename: string
) => {
  const worksheetData = [
    columns.map((c) => c.label),
    ...rows.map((row) =>
      columns.map((c) => row[c.value])
    ),
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  XLSX.writeFile(workbook, filename);
};
