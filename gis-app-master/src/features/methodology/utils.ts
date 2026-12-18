import { MethodologyStatus, MethodologyTab } from "./enums";
import { MethodologyRow } from "./types";

export const isMethodologyTab = (value: unknown): value is MethodologyTab =>
  Object.values(MethodologyTab).includes(value as MethodologyTab);

export const isWithUser = (row: MethodologyRow, userId?: number) =>
  !!userId && row.holder?.userId === userId && row.status !== MethodologyStatus.Issued;

export const matchesMethodology = (row: MethodologyRow, search: string) => {
  const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const text = [
    row.projectName,
    row.gsNo,
    row.createdBy?.name,
    row.createdBy?.designation,
    row.statusName,
    row.district,
    row.sector,
    row.sponsor,
    row.executing,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return words.every((w) => text.includes(w));
};

export const methodologyCount = (n: number) => `${n} ${n === 1 ? "methodology" : "methodologies"}`;
