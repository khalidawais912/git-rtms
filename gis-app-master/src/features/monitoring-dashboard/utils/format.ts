export const fmt = (n: number | undefined) => (n ?? 0).toLocaleString("en-US");

export const millionsToBillions = (m: number | undefined) =>
  ((m ?? 0) / 1000).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const percent = (part: number | undefined, total: number | undefined) =>
  total ? ((part ?? 0) / total) * 100 : 0;
