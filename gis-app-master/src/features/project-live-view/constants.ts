export const PHOTO_LIMIT = 6;

export const TREND_LINES = [
  { key: "planned", label: "Planned physical", tone: "var(--planned)", dashed: true },
  { key: "achieved", label: "Achieved physical", tone: "var(--achieved)", dashed: false },
  { key: "financial", label: "Financial", tone: "var(--financial)", dashed: false },
] as const;
