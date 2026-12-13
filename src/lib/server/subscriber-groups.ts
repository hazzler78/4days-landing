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

function addAll(target: Set<string>, ids: string[]) {
  ids.forEach((id) => target.add(id));
}

/**
 * Sources whose own consent names nyhetsbrevet En dag mer.
 * #guide posts "guide". Older clients may still send "landing-4days-ai".
 */
const NEWSLETTER_CONSENT_SOURCES = new Set([
  "guide",
  "landing-4days-ai",
  "nyhetsbrev",
  "publiceringslista",
]);

/**
 * Hermes consent is "korta tips om Hermes-start och AI-agenter…".
 * It does not name En dag mer, so Nyhetsbrev is opt-in only.
 */
export function isHermesSignupSource(source: string): boolean {
  return (
    source === "hermes-start" ||
    source === "hermes-guide" ||
    source === "vad-ar-en-ai-agent" ||
    source.startsWith("article-agent-")
  );
}

export type SubscriberGroupOptions = {
  /**
   * Separate checkbox for En dag mer.
   * Webbinar and Hermes need this. Their primary consent does not cover the newsletter.
   */
  newsletterOptIn?: boolean;
};

/**
 * Groups on the same upsert that sets status "unconfirmed".
 * Nyhetsbrev is added only when that signup's consent covers the newsletter.
 *
 * - guide / landing-4days-ai: Landningssida / Guide (MAILERLITE_GROUP_ID) + Nyhetsbrev
 * - nyhetsbrev: Nyhetsbrev only
 * - publiceringslista: MAILERLITE_LEADMAGNET_GROUP_ID + Nyhetsbrev
 * - webbinar: MAILERLITE_WEBINAR_GROUP_ID, plus Nyhetsbrev only when newsletterOptIn
 * - Hermes sources: MAILERLITE_HERMES_GROUP_ID, plus Nyhetsbrev only when newsletterOptIn
 *
 * A missing webinar or lead-magnet id does not fall back to Nyhetsbrev.
 * nyhetsbrev and publiceringslista never receive MAILERLITE_GROUP_ID.
 */
export function subscriberGroupIds(
  source: string,
  options: SubscriberGroupOptions = {}
): string[] {
  const groupIds = new Set<string>();
  const addNewsletter =
    NEWSLETTER_CONSENT_SOURCES.has(source) || options.newsletterOptIn === true;

  if (source === "webbinar") {
    addAll(groupIds, groupIdsFrom(process.env.MAILERLITE_WEBINAR_GROUP_ID));
  } else if (source === "publiceringslista") {
    addAll(groupIds, groupIdsFrom(process.env.MAILERLITE_LEADMAGNET_GROUP_ID));
  } else if (isHermesSignupSource(source)) {
    addAll(groupIds, groupIdsFrom(process.env.MAILERLITE_HERMES_GROUP_ID));
  } else if (source === "guide" || source === "landing-4days-ai") {
    addAll(groupIds, groupIdsFrom(process.env.MAILERLITE_GROUP_ID));
  }

  if (addNewsletter) {
    addAll(groupIds, newsletterGroupIds());
  }

  return Array.from(groupIds);
}
