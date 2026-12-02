import { siteConfig } from "@/lib/site";

/**
 * Webbinar "Kom igång med SI-agenter".
 *
 * Ett gratis Zoom-webbinar varannan onsdag kl. 15:00–15:45, Europe/Stockholm.
 * Ankaret är 2026-12-02. Nästa tillfälle räknas därifrån i steg om 14
 * kalenderdagar, så sommartid bara ändrar UTC-offset och inte klockslaget.
 *
 * Sidan, JSON-LD, /webbinar/nasta.ics, Google-länken och /webbinar.md
 * läser alla getNextSession(). Nästa tillfälle är det som inte har slutat.
 * En pågående session står kvar till 15:45, så datum och Zoom-knapp pekar
 * på samma tillfälle. Efter sluttiden flyttas allt fram av sig själv.
 */
export type WebinarSession = {
  /** ISO 8601, med offset eller Z. */
  start: string;
  /** ISO 8601, med offset eller Z. Måste vara efter start. */
  end: string;
};

/** First occurrence. Every later one is 14 calendar days after this date. */
export const WEBINAR_ANCHOR_DATE = "2026-12-02";

export const WEBINAR_INTERVAL_DAYS = 14;

/** Wall-clock start in Europe/Stockholm. */
export const WEBINAR_START_HOUR = 15;

export const WEBINAR_START_MINUTE = 0;

/** Session length. 15:00–15:45. */
export const WEBINAR_DURATION_MS = 45 * 60 * 1000;

export const webinarTimeZone = "Europe/Stockholm";

export const webinarPath = "/webbinar";

export const webinarIcsPath = "/webbinar/nasta.ics";

export const webinarZoomUrl =
  "https://us06web.zoom.us/j/6621000255?pwd=d8zXlw74UEbp62B1Nz0v7zdx1hxKEY.1";

export const webinarEventTitle =
  "Webbinar: Kom igång med SI-agenter (4days.ai)";

export const webinarPageTitle = "Webbinar: Kom igång med SI-agenter";

export const webinarPageDescription =
  "Två gånger i månaden visar vi hur du får agenter att jobba för dig, steg för steg med Grok Bot. Gratis och live via Zoom.";

export const webinarSteps = [
  "Vi ses live i Zoom, två gånger i månaden.",
  "Vi visar stegen i Grok Bot, så att agenter kan jobba för dig.",
  "Det är gratis.",
] as const;

/** Join button is primary from 30 minutes before start until the session ends. */
export const WEBINAR_JOIN_LEAD_MS = 30 * 60 * 1000;

export type JoinPhase = "live" | "soon" | "later" | "none";

const ZONE_SUFFIX = /(?:Z|[+-]\d{2}:\d{2})$/;

export function webinarCalendarDescription(): string {
  return [
    "Kom igång med SI-agenter (superintelligens), live med 4days.ai.",
    "",
    `Gå med i webbinaret: ${webinarZoomUrl}`,
    "",
    siteConfig.slogan,
  ].join("\n");
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Calendar-day arithmetic in UTC so the server timezone cannot shift the date. */
export function addCalendarDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return `${utc.getUTCFullYear()}-${pad(utc.getUTCMonth() + 1)}-${pad(utc.getUTCDate())}`;
}

/**
 * Offset of `timeZone` at `instant`, in milliseconds east of UTC.
 * Positive for Europe/Stockholm (+01:00 or +02:00).
 */
export function timeZoneOffsetMs(instant: Date, timeZone = webinarTimeZone): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  let hour = Number(get("hour"));
  if (hour === 24) hour = 0;
  const asUtc = Date.UTC(
    Number(get("year")),
    Number(get("month")) - 1,
    Number(get("day")),
    hour,
    Number(get("minute")),
    Number(get("second"))
  );
  return asUtc - instant.getTime();
}

/** 15:00 Europe/Stockholm on a calendar date, as a UTC instant. 15:00 is never inside the DST gap. */
export function zonedLocalToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone = webinarTimeZone
): Date {
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, 0);
  const offset = timeZoneOffsetMs(new Date(utcGuess), timeZone);
  let utc = utcGuess - offset;
  const offsetAtResult = timeZoneOffsetMs(new Date(utc), timeZone);
  if (offsetAtResult !== offset) {
    utc = utcGuess - offsetAtResult;
  }
  return new Date(utc);
}

export function toIsoWithOffset(instant: Date, timeZone = webinarTimeZone): string {
  const offset = timeZoneOffsetMs(instant, timeZone);
  const local = new Date(instant.getTime() + offset);
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  const offsetHour = Math.floor(abs / 3_600_000);
  const offsetMinute = Math.floor((abs % 3_600_000) / 60_000);
  return (
    `${local.getUTCFullYear()}-${pad(local.getUTCMonth() + 1)}-${pad(local.getUTCDate())}` +
    `T${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}:${pad(local.getUTCSeconds())}` +
    `${sign}${pad(offsetHour)}:${pad(offsetMinute)}`
  );
}

/** Occurrence 0 is the anchor. Later indexes step 14 calendar days. */
export function sessionForOccurrence(index: number): WebinarSession {
  const date = addCalendarDays(WEBINAR_ANCHOR_DATE, index * WEBINAR_INTERVAL_DAYS);
  const [year, month, day] = date.split("-").map(Number);
  const start = zonedLocalToUtc(
    year,
    month,
    day,
    WEBINAR_START_HOUR,
    WEBINAR_START_MINUTE
  );
  const end = new Date(start.getTime() + WEBINAR_DURATION_MS);
  return {
    start: toIsoWithOffset(start),
    end: toIsoWithOffset(end),
  };
}

function parseSession(session: WebinarSession): { start: Date; end: Date } | null {
  const startRaw = session.start?.trim() ?? "";
  const endRaw = session.end?.trim() ?? "";
  if (!ZONE_SUFFIX.test(startRaw) || !ZONE_SUFFIX.test(endRaw)) return null;
  const start = new Date(startRaw);
  const end = new Date(endRaw);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  if (end.getTime() <= start.getTime()) return null;
  return { start, end };
}

/**
 * Earliest session that has not ended yet. A live session stays "next"
 * until 15:45, then the date rolls to the following Wednesday.
 */
export function getNextSession(now: Date = new Date()): WebinarSession | null {
  const anchor = parseSession(sessionForOccurrence(0));
  if (!anchor) return null;

  let index = 0;
  if (now.getTime() >= anchor.end.getTime()) {
    const intervalMs = WEBINAR_INTERVAL_DAYS * 24 * 60 * 60 * 1000;
    // 14 calendar days are not always 14×24 hours across a DST change.
    index = Math.max(
      0,
      Math.floor((now.getTime() - anchor.start.getTime()) / intervalMs) - 1
    );
  }

  for (let guard = 0; guard < 8; guard += 1) {
    const session = sessionForOccurrence(index);
    const parsed = parseSession(session);
    if (!parsed) return null;
    if (parsed.end.getTime() > now.getTime()) return session;
    index += 1;
  }

  const fallback = sessionForOccurrence(index);
  return parseSession(fallback) ? fallback : null;
}

export function joinPhase(
  session: WebinarSession | null,
  now: Date = new Date()
): JoinPhase {
  if (!session) return "none";
  const parsed = parseSession(session);
  if (!parsed) return "none";
  const t = now.getTime();
  if (t > parsed.end.getTime()) return "later";
  if (t >= parsed.start.getTime()) return "live";
  if (t >= parsed.start.getTime() - WEBINAR_JOIN_LEAD_MS) return "soon";
  return "later";
}

/** True from 30 minutes before start until the session has ended. */
export function isZoomJoinOpen(now: Date = new Date()): boolean {
  const phase = joinPhase(getNextSession(now), now);
  return phase === "live" || phase === "soon";
}

export const webinarZoomEmailNote =
  "Zoom-länken kommer i mejlet från fourdays.ai.";

export const webinarCalendarLinkLabel = "Lägg i kalender";

/** What the signup confirmation shows for this moment. */
export function webinarSignupFollowUp(now: Date = new Date()): {
  showZoom: boolean;
  whenLabel: string | null;
  icsPath: string;
  zoomUrl: string;
  emailNote: string;
  calendarLabel: string;
} {
  const session = getNextSession(now);
  return {
    showZoom: isZoomJoinOpen(now),
    whenLabel: session ? `Nästa tillfälle: ${formatSessionWhen(session)}` : null,
    icsPath: webinarIcsPath,
    zoomUrl: webinarZoomUrl,
    emailNote: webinarZoomEmailNote,
    calendarLabel: webinarCalendarLinkLabel,
  };
}

function cleanSpaces(value: string): string {
  return value.replace(/[\u00a0\u202f]/g, " ");
}

function capitalize(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** "Onsdag 3 december 2026, kl. 12:00–13:00" in Europe/Stockholm. */
export function formatSessionWhen(session: WebinarSession): string {
  const start = new Date(session.start);
  const end = new Date(session.end);
  const dateFmt = new Intl.DateTimeFormat("sv-SE", {
    timeZone: webinarTimeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeFmt = new Intl.DateTimeFormat("sv-SE", {
    timeZone: webinarTimeZone,
    hour: "2-digit",
    minute: "2-digit",
  });
  const startDate = capitalize(cleanSpaces(dateFmt.format(start)));
  const endDate = capitalize(cleanSpaces(dateFmt.format(end)));
  const startTime = cleanSpaces(timeFmt.format(start));
  const endTime = cleanSpaces(timeFmt.format(end));
  if (startDate === endDate) {
    return `${startDate}, kl. ${startTime}–${endTime}`;
  }
  return `${startDate}, kl. ${startTime} – ${endDate}, kl. ${endTime}`;
}

export function toUtcBasic(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

export function toZonedBasic(iso: string, timeZone = webinarTimeZone): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  let hour = get("hour");
  if (hour === "24") hour = "00";
  return `${get("year")}${get("month")}${get("day")}T${hour}${get("minute")}${get("second")}`;
}

export function googleCalendarUrl(session: WebinarSession): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: webinarEventTitle,
    dates: `${toUtcBasic(session.start)}/${toUtcBasic(session.end)}`,
    details: webinarCalendarDescription(),
    location: webinarZoomUrl,
    ctz: webinarTimeZone,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Markdown for /webbinar.md. The date comes from getNextSession(now). */
export function renderWebinarMarkdown(now: Date = new Date()): string {
  const next = getNextSession(now);
  const pageUrl = `${siteConfig.url}${webinarPath}`;
  const when = next
    ? `Nästa tillfälle: ${formatSessionWhen(next)}`
    : "Datum för nästa tillfälle kommer snart";
  const timeNote = next ? "\n\nSvensk tid (Europe/Stockholm)." : "";
  const actions = next
    ? `\n\n[Påminn mig](${pageUrl}#paminnelse) [Lägg till i kalendern](${siteConfig.url}${webinarIcsPath}) [Gå med i webbinaret (öppnas i ny flik)](${webinarZoomUrl})\n\n[Lägg till i Google Kalender (öppnas i ny flik)](${googleCalendarUrl(next)})`
    : `\n\n[Påminn mig](${pageUrl}#paminnelse)`;

  const steps = webinarSteps.map((step) => `- ${step}`).join("\n");

  return [
    `> Källa: ${pageUrl}`,
    "",
    "Webbinar",
    "",
    "# Kom igång med SI-agenter",
    "",
    "SI betyder superintelligens.",
    "",
    webinarPageDescription,
    "",
    `4days.ai · ${siteConfig.slogan}`,
    "",
    when + timeNote + actions,
    "",
    "## Få en påminnelse",
    "",
    "Lämna dina uppgifter så hör vi av oss inför nästa tillfälle. Du bekräftar anmälan i mejlen.",
    "",
    "### Så går det till",
    "",
    steps,
    "",
    `Vill du prata om ert eget upplägg? [Boka 30 min](${siteConfig.calendlyUrl}).`,
    "",
  ].join("\n");
}
