const dateFmt = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const dateShortFmt = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const timeFmt = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export function formatDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}

export function formatDateShort(iso: string): string {
  return dateShortFmt.format(new Date(iso));
}

export function formatTime(iso: string): string {
  return `${timeFmt.format(new Date(iso)).replace(".", ":")} WIB`;
}

export function formatDateRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const sameDay =
    start.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" }) ===
    end.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" });
  if (sameDay) {
    return `${formatDate(startIso)}, ${formatTime(startIso)} sampai ${formatTime(endIso)}`;
  }
  return `${formatDate(startIso)} sampai ${formatDate(endIso)}`;
}
