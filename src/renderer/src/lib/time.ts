export const CITY_LIMIT_MS = 40 * 60 * 1000;
export const CITY_WARN_MS = 5 * 60 * 1000;
export const WIPE_MS = 7 * 24 * 60 * 60 * 1000;

export function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(
    Math.round(value),
  );
}

export function formatDuration(ms: number): string {
  const safe = Math.max(0, ms);
  const total = Math.floor(safe / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatClock(ms: number): string {
  const safe = Math.max(0, ms);
  const total = Math.floor(safe / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function serverProgress(openedAt: string, now: number) {
  if (!openedAt) return null;
  const start = new Date(openedAt).getTime();
  if (Number.isNaN(start)) return null;
  const elapsed = Math.max(0, now - start);
  const left = WIPE_MS - elapsed;
  const day = Math.min(7, Math.floor(elapsed / (24 * 60 * 60 * 1000)) + 1);
  return { day, left, overdue: left <= 0, start };
}

export function nextFreshServers(now: number) {
  const eu = nextUtcHour(now, 17);
  const us = nextEasternHour(now, 20);
  return { eu, us };
}

function nextUtcHour(now: number, hour: number): Date {
  const date = new Date(now);
  const next = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), hour, 0, 0));
  if (next.getTime() <= now) next.setUTCDate(next.getUTCDate() + 1);
  return next;
}

function nextEasternHour(now: number, hour: number): Date {
  const start = new Date(now);
  start.setSeconds(0, 0);
  for (let offset = 1; offset <= 48 * 60; offset += 1) {
    const candidate = new Date(start.getTime() + offset * 60 * 1000);
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(candidate);
    const easternHour = Number(parts.find((part) => part.type === "hour")?.value ?? -1);
    const easternMinute = Number(parts.find((part) => part.type === "minute")?.value ?? -1);
    if (easternHour === hour && easternMinute === 0) return candidate;
  }
  return new Date(now);
}

export function formatLocal(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
