// The arithmetic of /new-year, kept free of React.

export type Phase = { year: number; arrived: boolean };

// The new year is celebrated through January; after that the page counts
// down to the next one, so it never goes stale.
export function phaseAt(now: number): Phase {
  const date = new Date(now);
  const arrived = date.getMonth() === 0;
  return { year: date.getFullYear() + (arrived ? 0 : 1), arrived };
}

export function localMidnight(year: number) {
  return new Date(year, 0, 1).getTime();
}

/** The instant 1 January `year`, 00:00, happens in an IANA time zone. */
export function zoneMidnight(year: number, timeZone: string) {
  const wall = Date.UTC(year, 0, 1);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(wall);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  const shown = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return wall - (shown - wall);
}

export function split(seconds: number) {
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
}

export const pad = (value: number) => String(value).padStart(2, "0");
