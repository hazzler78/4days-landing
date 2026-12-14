/** MailerLite group "Nyhetsbrev" (weekly "En dag mer"). */
const DEFAULT_NEWSLETTER_GROUP_ID = "204098412960810629";

function groupIdsFrom(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

function newsletterGroupIds(): string[] {
  const configured = groupIdsFrom(process.env.MAILERLITE_NEWSLETTER_GROUP_ID);
  return configured.length > 0 ? configured : [DEFAULT_NEWSLETTER_GROUP_ID];
}

/**
 * Hermes tips use their own group when it is set, otherwise the landing group.
 * They are not webinar signups and must not inherit the webinar-only path.
 */
export function isHermesSource(source: string): boolean {
  return (
    source === "hermes-start" ||
    source === "hermes-guide" ||
    source === "vad-ar-en-ai-agent" ||
    source.startsWith("article-agent-")
  );
}

export type SubscriberGroupOptions = {
  /**
   * Webinar signups join Nyhetsbrev only when this is true.
   * Other sources ignore it: their own consent already covers En dag mer,
   * or they never include that group.
   */
  newsletter?: boolean;
};

/**
 * Groups for one MailerLite upsert (status "unconfirmed").
 * MailerLite confirms the subscriber once; it does not send one email per group.
 *
 * - webbinar: only MAILERLITE_WEBINAR_GROUP_ID. Nyhetsbrev is added only when
 *   `newsletter` is true. A missing env var does not fall back to Nyhetsbrev
 *   or to the landing group.
 * - Hermes sources: MAILERLITE_HERMES_GROUP_ID when set, otherwise the landing
 *   group, plus Nyhetsbrev (consent is for ongoing tips, not a one-off reminder).
 * - nyhetsbrev: Nyhetsbrev only. Not the landing/guide group.
 * - publiceringslista: MAILERLITE_LEADMAGNET_GROUP_ID plus Nyhetsbrev.
 *   Not the landing/guide group. A missing lead-magnet id is omitted.
 * - anything else (landing / guide): landing group plus Nyhetsbrev.
 */
export function subscriberGroupIds(
  source: string,
  options: SubscriberGroupOptions = {}
): string[] {
  const groupIds = new Set<string>();
  const add = (value: string | undefined) => {
    groupIdsFrom(value).forEach((id) => groupIds.add(id));
  };
  const addNewsletter = () => {
    newsletterGroupIds().forEach((id) => groupIds.add(id));
  };

  if (source === "webbinar") {
    add(process.env.MAILERLITE_WEBINAR_GROUP_ID);
    if (options.newsletter) addNewsletter();
    return Array.from(groupIds);
  }

  if (isHermesSource(source)) {
    const hermesIds = groupIdsFrom(process.env.MAILERLITE_HERMES_GROUP_ID);
    if (hermesIds.length > 0) {
      hermesIds.forEach((id) => groupIds.add(id));
    } else {
      add(process.env.MAILERLITE_GROUP_ID);
    }
    addNewsletter();
    return Array.from(groupIds);
  }

  if (source === "nyhetsbrev") {
    addNewsletter();
    return Array.from(groupIds);
  }

  if (source === "publiceringslista") {
    add(process.env.MAILERLITE_LEADMAGNET_GROUP_ID);
    addNewsletter();
    return Array.from(groupIds);
  }

  add(process.env.MAILERLITE_GROUP_ID);
  addNewsletter();
  return Array.from(groupIds);
}
