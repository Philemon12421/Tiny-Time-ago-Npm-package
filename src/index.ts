/** Anything we can turn into a point in time. Numbers are millisecond timestamps. */
export type DateInput = Date | number | string;

export interface TimeAgoOptions {
  /** BCP 47 locale(s), e.g. "en", "fr", "es-MX". Defaults to the runtime's locale. */
  locale?: string | string[];
  /**
   * "long"   -> "5 minutes ago"
   * "short"  -> "5 min. ago"
   * "narrow" -> "5m ago" (most compact; exact output depends on the locale)
   * @default "long"
   */
  style?: "long" | "short" | "narrow";
  /**
   * "always" -> "1 day ago"
   * "auto"   -> "yesterday" (where the locale has a word for it)
   * @default "always"
   */
  numeric?: "always" | "auto";
  /** Reference point for "now". Handy for tests and server-rendered pages. @default Date.now() */
  now?: DateInput;
  /** Differences smaller than this many seconds read as "now". @default 5 */
  justNowThreshold?: number;
}

// Seconds per unit, largest first. Months and years use average lengths.
const UNITS: ReadonlyArray<readonly [Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 31_557_600], // 365.25 days
  ["month", 2_629_800], // 365.25 / 12 days
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
  ["second", 1],
];

const formatters = new Map<string, Intl.RelativeTimeFormat>();

function getFormatter(
  locale: string | string[] | undefined,
  style: "long" | "short" | "narrow",
  numeric: "always" | "auto",
): Intl.RelativeTimeFormat {
  const key = `${Array.isArray(locale) ? locale.join(",") : (locale ?? "")}|${style}|${numeric}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.RelativeTimeFormat(locale, { style, numeric });
    formatters.set(key, formatter);
  }
  return formatter;
}

function toMillis(input: DateInput, label: string): number {
  const ms =
    input instanceof Date
      ? input.getTime()
      : typeof input === "number"
        ? input
        : typeof input === "string"
          ? Date.parse(input)
          : NaN;

  if (!Number.isFinite(ms)) {
    throw new TypeError(`timeAgo: invalid ${label}: ${String(input)}`);
  }
  return ms;
}

/**
 * Format a date as a human-friendly relative time.
 *
 * @example
 * timeAgo(Date.now() - 5 * 60_000);          // "5 minutes ago"
 * timeAgo(Date.now() + 3 * 86_400_000);      // "in 3 days"
 * timeAgo("2026-01-01", { locale: "fr" });   // "il y a 11 mois" (depending on today's date)
 *
 * @throws {TypeError} if `date` (or `options.now`) can't be parsed into a valid date.
 */
export function timeAgo(date: DateInput, options: TimeAgoOptions = {}): string {
  const {
    locale,
    style = "long",
    numeric = "always",
    now,
    justNowThreshold = 5,
  } = options;

  const target = toMillis(date, "date");
  const reference = now === undefined ? Date.now() : toMillis(now, "now");
  const diffSeconds = (target - reference) / 1000; // negative = past, positive = future

  const abs = Math.abs(diffSeconds);

  // "now" is a special phrase, so it always uses numeric: "auto".
  if (abs < justNowThreshold) {
    return getFormatter(locale, style, "auto").format(0, "second");
  }

  const formatter = getFormatter(locale, style, numeric);

  for (const [unit, secondsInUnit] of UNITS) {
    if (abs >= secondsInUnit) {
      // Truncate toward zero so 59m59s stays "59 minutes", never "60 minutes".
      return formatter.format(Math.trunc(diffSeconds / secondsInUnit), unit);
    }
  }

  // Only reachable when justNowThreshold is below 1 second.
  return formatter.format(Math.trunc(diffSeconds), "second");
}
