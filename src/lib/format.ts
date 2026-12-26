export function formatInr(amount: number): string {
  return Math.round(amount).toLocaleString('en-IN');
}

export function parseNumber(value: string): number {
  const parsed = Number(value.replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

const LAKH = 100_000;
const MAX_LAKH_INPUT = 1_000;

/** People say "24 LPA", so 24 means ₹24 lakh. Anything from 1,000 up is already in rupees. */
export function rupeesFromCtcInput(value: string): number {
  const parsed = parseNumber(value);
  return Math.round(parsed >= MAX_LAKH_INPUT ? parsed : parsed * LAKH);
}

export function ctcInputFromRupees(annualCtc: number): string {
  return annualCtc > 0 ? String(annualCtc / LAKH) : '';
}

export function formatKm(km: number): string {
  return km.toFixed(1);
}

/** Whole minutes, for reading at a glance. */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

/** Like formatDuration, but a few seconds never read as no time at all. */
export function formatStuck(totalSeconds: number): string {
  return totalSeconds > 0 && totalSeconds < 60 ? 'under a minute' : formatDuration(totalSeconds);
}

/** GPS is not exact, so this goes in steps of 50 m, and says nothing when close enough to be there. */
export function formatAway(meters: number): string | undefined {
  return meters < 100 ? undefined : `About ${Math.round(meters / 50) * 50} m away`;
}

export function formatRides(count: number): string {
  return `${count} ${count === 1 ? 'ride' : 'rides'}`;
}

export function createId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function invoiceNumber(createdAt: string, id: string): string {
  const date = new Date(createdAt);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const suffix = id.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase().padStart(4, '0');
  return `TB-${yyyy}${mm}${dd}-${suffix}`;
}

export function formatClock(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
}

/** When a ride started and ended. */
export function formatClockRange(startIso: string, endIso: string): string {
  return `${formatClock(startIso)} to ${formatClock(endIso)}`;
}

export function formatDisplayDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** One date, or the first and the last. */
export function formatPeriod(firstIso: string, lastIso: string): string {
  const [first, last] = [formatDisplayDate(firstIso), formatDisplayDate(lastIso)];
  return first === last ? last : `${first} to ${last}`;
}
