import { afterEach, describe, expect, it, vi } from "vitest";
import { timeAgo } from "../src/index";

// A fixed reference point keeps every test deterministic.
const NOW = Date.UTC(2026, 10, 25, 12, 0, 0);
const SEC = 1000;
const MIN = 60 * SEC;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

const ago = (ms: number, options = {}) => timeAgo(NOW - ms, { now: NOW, ...options });
const ahead = (ms: number, options = {}) => timeAgo(NOW + ms, { now: NOW, ...options });

describe("past times", () => {
  it("reads as 'now' under the threshold", () => {
    expect(ago(0)).toBe("now");
    expect(ago(3 * SEC)).toBe("now");
    expect(ahead(4 * SEC)).toBe("now");
  });

  it("uses seconds", () => {
    expect(ago(30 * SEC)).toBe("30 seconds ago");
  });

  it("uses minutes, never rolling over to '60 minutes'", () => {
    expect(ago(5 * MIN)).toBe("5 minutes ago");
    expect(ago(HOUR - SEC)).toBe("59 minutes ago");
  });

  it("uses hours, days, weeks, months and years", () => {
    expect(ago(3 * HOUR)).toBe("3 hours ago");
    expect(ago(2 * DAY)).toBe("2 days ago");
    expect(ago(14 * DAY)).toBe("2 weeks ago");
    expect(ago(100 * DAY)).toBe("3 months ago");
    expect(ago(400 * DAY)).toBe("1 year ago");
  });
});

describe("future times", () => {
  it("formats upcoming dates", () => {
    expect(ahead(3 * DAY)).toBe("in 3 days");
    expect(ahead(2 * HOUR)).toBe("in 2 hours");
    expect(ahead(30 * SEC)).toBe("in 30 seconds");
  });
});

describe("options", () => {
  it("supports short and narrow styles", () => {
    expect(ago(5 * MIN, { style: "short" })).toBe("5 min. ago");
    expect(ago(5 * MIN, { style: "narrow" })).toBe("5m ago");
    expect(ago(2 * DAY, { style: "narrow" })).toBe("2d ago");
  });

  it("supports numeric: 'auto'", () => {
    expect(ago(DAY, { numeric: "auto" })).toBe("yesterday");
    expect(ahead(DAY, { numeric: "auto" })).toBe("tomorrow");
    expect(ago(DAY)).toBe("1 day ago");
  });

  it("supports other locales", () => {
    expect(ago(5 * MIN, { locale: "fr" })).toBe("il y a 5 minutes");
    expect(ago(5 * MIN, { locale: "es" })).toBe("hace 5 minutos");
    expect(ahead(3 * DAY, { locale: "de" })).toBe("in 3 Tagen");
    expect(ago(0, { locale: "fr" })).toBe("maintenant");
  });

  it("respects a custom justNowThreshold", () => {
    expect(ago(20 * SEC, { justNowThreshold: 30 })).toBe("now");
    expect(ago(20 * SEC, { justNowThreshold: 5 })).toBe("20 seconds ago");
  });
});

describe("input handling", () => {
  it("accepts Date, timestamp and ISO string equally", () => {
    const target = NOW - 2 * HOUR;
    const expected = "2 hours ago";
    expect(timeAgo(new Date(target), { now: NOW })).toBe(expected);
    expect(timeAgo(target, { now: NOW })).toBe(expected);
    expect(timeAgo(new Date(target).toISOString(), { now: NOW })).toBe(expected);
  });

  it("accepts Date, ISO string and timestamp for `now`", () => {
    const target = NOW - 2 * HOUR;
    expect(timeAgo(target, { now: new Date(NOW) })).toBe("2 hours ago");
    expect(timeAgo(target, { now: new Date(NOW).toISOString() })).toBe("2 hours ago");
  });

  it("throws a clear TypeError for invalid dates", () => {
    expect(() => timeAgo("not a date")).toThrow(TypeError);
    expect(() => timeAgo("not a date")).toThrow(/invalid date/);
    expect(() => timeAgo(NaN)).toThrow(TypeError);
    expect(() => timeAgo(new Date("nope"))).toThrow(TypeError);
    expect(() => timeAgo(Infinity)).toThrow(TypeError);
  });

  it("throws a clear TypeError for an invalid `now`", () => {
    expect(() => timeAgo(NOW, { now: "garbage" })).toThrow(/invalid now/);
  });
});

describe("default reference time", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("uses the current time when `now` is omitted", () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    expect(timeAgo(NOW - 10 * MIN)).toBe("10 minutes ago");
    expect(timeAgo(NOW + DAY)).toBe("in 1 day");
  });
});
