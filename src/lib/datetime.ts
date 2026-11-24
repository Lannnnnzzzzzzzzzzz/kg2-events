// Waktu di formulir selalu dibaca sebagai waktu Jakarta (UTC+7, tanpa DST).

export function toJakartaInputValue(iso: string): string {
  const shifted = new Date(new Date(iso).getTime() + 7 * 3600 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}T${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`;
}

export function fromJakartaInputValue(value: string): string {
  // value berbentuk "2026-11-25T09:00"
  return new Date(`${value}:00+07:00`).toISOString();
}
