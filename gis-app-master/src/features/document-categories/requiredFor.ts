import { DocumentCategoryNode } from "./types";

export const REQUIRED_FOR_TYPES = [
  { code: "PCIV", name: "PC-IV" },
  { code: "PCV", name: "PC-V" },
  { code: "Monitoring", name: "Monitoring" },
] as const;

export type RequiredForCode = (typeof REQUIRED_FOR_TYPES)[number]["code"];

const ALL_CODES: RequiredForCode[] = REQUIRED_FOR_TYPES.map((t) => t.code);
const order = (codes: RequiredForCode[]) => ALL_CODES.filter((c) => codes.includes(c));

export const supportsSeveral = (tree?: DocumentCategoryNode[]): boolean =>
  !!tree?.some((n) => "requiredForCodes" in n || supportsSeveral(n.children));

const LEGACY: Record<number, RequiredForCode[]> = { 1: ["PCIV"], 2: ["PCV"], 3: ["Monitoring"], 4: ALL_CODES };

export const codesOf = (node: Pick<DocumentCategoryNode, "requiredFor" | "requiredForCodes">): RequiredForCode[] => {
  if (Array.isArray(node.requiredForCodes)) {
    const codes = node.requiredForCodes.map((c) => c.toLowerCase());
    if (codes.includes("all")) return ALL_CODES;
    return ALL_CODES.filter((c) => codes.includes(c.toLowerCase()));
  }
  return node.requiredFor ? (LEGACY[node.requiredFor] ?? []) : [];
};

export const requiredForName = (codes: RequiredForCode[]) =>
  !codes.length
    ? "Optional"
    : codes.length === ALL_CODES.length
      ? "All"
      : order(codes)
          .map((c) => REQUIRED_FOR_TYPES.find((t) => t.code === c)!.name)
          .join(" + ");

export const requiredForBody = (
  codes: RequiredForCode[],
  several: boolean,
): { value: string[] | string | null } | { error: string } => {
  const picked = order(codes);
  if (!picked.length) return { value: null };
  if (several) return { value: picked };
  if (picked.length === ALL_CODES.length) return { value: "All" };
  if (picked.length === 1) return { value: picked[0] };
  return {
    error:
      "This server saves one proforma or All for now. Choose one, or All, until the new document rules build is deployed.",
  };
};

export const newlyRequired = (before: RequiredForCode[], after: RequiredForCode[]) =>
  order(after.filter((c) => !before.includes(c)));
