import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatSessionWhen,
  getNextSession,
  googleCalendarUrl,
  isZoomJoinOpen,
  joinPhase,
  renderWebinarMarkdown,
  sessionForOccurrence,
  webinarSignupFollowUp,
  WEBINAR_JOIN_LEAD_MS,
} from "../src/content/webinar";
import { buildWebinarIcs } from "../src/lib/server/webinar-ics";

describe("webbinar schedule", () => {
  it("anchors on 2 Dec 2026 at 15:00 Swedish winter time", () => {
    const session = sessionForOccurrence(0);
    assert.equal(session.start, "2026-12-02T15:00:00+01:00");
    assert.equal(session.end, "2026-12-02T15:45:00+01:00");
    assert.equal(
      formatSessionWhen(session),
      "Onsdag 2 december 2026, kl. 15:00–15:45"
    );
  });

  it("keeps the live session until 15:45, then rolls 14 days", () => {
    const during = getNextSession(new Date("2026-12-02T14:30:00Z"));
    assert.equal(during?.start, "2026-12-02T15:00:00+01:00");

    const atEnd = getNextSession(new Date("2026-12-02T14:45:00Z"));
    assert.equal(atEnd?.start, "2026-12-16T15:00:00+01:00");
    assert.equal(atEnd?.end, "2026-12-16T15:45:00+01:00");

    const after16 = getNextSession(new Date("2026-12-16T14:45:00Z"));
    assert.equal(after16?.start, "2026-12-30T15:00:00+01:00");
    assert.match(formatSessionWhen(after16!), /^Onsdag 30 december 2026/);
  });

  it("uses summer time after the March transition and winter time after October", () => {
    const summer = getNextSession(new Date("2027-04-07T12:00:00Z"));
    assert.equal(summer?.start, "2027-04-07T15:00:00+02:00");
    assert.equal(summer?.end, "2027-04-07T15:45:00+02:00");

    const winter = getNextSession(new Date("2027-11-03T13:00:00Z"));
    assert.equal(winter?.start, "2027-11-03T15:00:00+01:00");
    assert.equal(winter?.end, "2027-11-03T15:45:00+01:00");
  });

  it("stays on Wednesday at 15:00 far ahead", () => {
    const session = getNextSession(new Date("2030-06-01T00:00:00Z"));
    assert.ok(session);
    assert.match(session.start, /T15:00:00\+02:00$/);
    assert.match(formatSessionWhen(session), /^Onsdag .+ kl\. 15:00–15:45$/);
  });

  it("puts the same instant in JSON-ready ISO, Google, ICS and markdown", () => {
    const now = new Date("2026-12-02T15:00:00Z");
    const session = getNextSession(now);
    assert.ok(session);
    assert.equal(session.start, "2026-12-16T15:00:00+01:00");

    const google = googleCalendarUrl(session);
    assert.match(google, /dates=20261216T140000Z%2F20261216T144500Z/);
    assert.match(google, /ctz=Europe%2FStockholm/);

    const ics = buildWebinarIcs(session, now);
    assert.match(ics, /DTSTART;TZID=Europe\/Stockholm:20261216T150000/);
    assert.match(ics, /DTEND;TZID=Europe\/Stockholm:20261216T154500/);

    const md = renderWebinarMarkdown(now);
    assert.match(md, /Nästa tillfälle: Onsdag 16 december 2026, kl\. 15:00–15:45/);
    assert.doesNotMatch(md, /2 december 2026/);
    assert.match(md, /dates=20261216T140000Z%2F20261216T144500Z/);
    assert.match(md, /\/webbinar\/nasta\.ics/);
  });

  it("shows date and calendar outside the join window, and hides them inside it", () => {
    const far = webinarSignupFollowUp(new Date("2026-12-16T12:00:00Z"));
    assert.equal(far.showZoom, false);
    assert.equal(
      far.whenLabel,
      "Nästa tillfälle: Onsdag 16 december 2026, kl. 15:00–15:45"
    );
    assert.equal(far.calendarLabel, "Lägg i kalender");
    assert.equal(far.icsPath, "/webbinar/nasta.ics");
    assert.equal(far.emailNote, "Zoom-länken kommer i mejlet från fourdays.ai.");

    const soon = webinarSignupFollowUp(new Date("2026-12-16T13:40:00Z"));
    assert.equal(soon.showZoom, true);
    assert.match(soon.zoomUrl, /^https:\/\/us06web\.zoom\.us\//);
  });

  it("opens the Zoom join window 30 minutes before start and closes it at the end", () => {
    assert.equal(WEBINAR_JOIN_LEAD_MS, 30 * 60 * 1000);
    const session = getNextSession(new Date("2026-12-16T12:00:00Z"));
    assert.equal(joinPhase(session, new Date("2026-12-16T13:29:00Z")), "later");
    assert.equal(joinPhase(session, new Date("2026-12-16T13:30:00Z")), "soon");
    assert.equal(isZoomJoinOpen(new Date("2026-12-16T13:29:00Z")), false);
    assert.equal(isZoomJoinOpen(new Date("2026-12-16T13:30:00Z")), true);
    assert.equal(isZoomJoinOpen(new Date("2026-12-16T14:20:00Z")), true);
    assert.equal(isZoomJoinOpen(new Date("2026-12-16T14:45:00Z")), false);
  });
});
