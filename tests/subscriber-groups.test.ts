import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { subscriberGroupIds } from "../src/lib/server/subscriber-groups";

const KEYS = [
  "MAILERLITE_GROUP_ID",
  "MAILERLITE_NEWSLETTER_GROUP_ID",
  "MAILERLITE_WEBINAR_GROUP_ID",
  "MAILERLITE_LEADMAGNET_GROUP_ID",
  "MAILERLITE_HERMES_GROUP_ID",
] as const;

const original = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]));

function setEnv(values: Partial<Record<(typeof KEYS)[number], string>>) {
  for (const key of KEYS) {
    const value = values[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

afterEach(() => {
  for (const key of KEYS) {
    const value = original[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

const NEWS = "204098412960810629";
const GUIDE = "guide-group";
const WEB = "206690148181608337";
const LEAD = "206690149915952170";
const HERMES = "193416453376967920";

describe("subscriberGroupIds", () => {
  it("adds Nyhetsbrev and the guide group for guide signups", () => {
    setEnv({
      MAILERLITE_GROUP_ID: GUIDE,
      MAILERLITE_NEWSLETTER_GROUP_ID: NEWS,
    });
    assert.deepEqual(subscriberGroupIds("guide").sort(), [GUIDE, NEWS].sort());
    assert.deepEqual(
      subscriberGroupIds("landing-4days-ai").sort(),
      [GUIDE, NEWS].sort()
    );
  });

  it("keeps nyhetsbrev out of the guide group", () => {
    setEnv({
      MAILERLITE_GROUP_ID: GUIDE,
      MAILERLITE_NEWSLETTER_GROUP_ID: NEWS,
      MAILERLITE_LEADMAGNET_GROUP_ID: LEAD,
    });
    assert.deepEqual(subscriberGroupIds("nyhetsbrev"), [NEWS]);
  });

  it("adds the lead magnet group and Nyhetsbrev, not the guide group", () => {
    setEnv({
      MAILERLITE_GROUP_ID: GUIDE,
      MAILERLITE_NEWSLETTER_GROUP_ID: NEWS,
      MAILERLITE_LEADMAGNET_GROUP_ID: LEAD,
    });
    assert.deepEqual(
      subscriberGroupIds("publiceringslista").sort(),
      [LEAD, NEWS].sort()
    );
  });

  it("still adds Nyhetsbrev for Publiceringslistan when the lead magnet id is missing", () => {
    setEnv({
      MAILERLITE_GROUP_ID: GUIDE,
      MAILERLITE_NEWSLETTER_GROUP_ID: NEWS,
    });
    assert.deepEqual(subscriberGroupIds("publiceringslista"), [NEWS]);
    assert.equal(subscriberGroupIds("publiceringslista").includes(GUIDE), false);
  });

  it("puts a webinar signup only in the webinar group", () => {
    setEnv({
      MAILERLITE_WEBINAR_GROUP_ID: WEB,
      MAILERLITE_NEWSLETTER_GROUP_ID: NEWS,
      MAILERLITE_GROUP_ID: GUIDE,
    });
    assert.deepEqual(subscriberGroupIds("webbinar"), [WEB]);
    assert.deepEqual(
      subscriberGroupIds("webbinar", { newsletterOptIn: false }),
      [WEB]
    );
  });

  it("adds Nyhetsbrev for a webinar signup only when opted in", () => {
    setEnv({
      MAILERLITE_WEBINAR_GROUP_ID: WEB,
      MAILERLITE_NEWSLETTER_GROUP_ID: NEWS,
    });
    assert.deepEqual(
      subscriberGroupIds("webbinar", { newsletterOptIn: true }).sort(),
      [WEB, NEWS].sort()
    );
  });

  it("does not fall back to Nyhetsbrev when the webinar group is missing", () => {
    setEnv({
      MAILERLITE_NEWSLETTER_GROUP_ID: NEWS,
      MAILERLITE_GROUP_ID: GUIDE,
    });
    assert.deepEqual(subscriberGroupIds("webbinar"), []);
    assert.deepEqual(
      subscriberGroupIds("webbinar", { newsletterOptIn: true }),
      [NEWS]
    );
  });

  it("keeps Hermes sources out of Nyhetsbrev unless they opt in", () => {
    setEnv({
      MAILERLITE_HERMES_GROUP_ID: HERMES,
      MAILERLITE_NEWSLETTER_GROUP_ID: NEWS,
      MAILERLITE_GROUP_ID: GUIDE,
    });
    for (const source of [
      "hermes-start",
      "hermes-guide",
      "vad-ar-en-ai-agent",
      "article-agent-foo",
    ]) {
      assert.deepEqual(subscriberGroupIds(source), [HERMES], source);
      assert.deepEqual(
        subscriberGroupIds(source, { newsletterOptIn: true }).sort(),
        [HERMES, NEWS].sort(),
        source
      );
    }
  });

  it("does not fall back to Nyhetsbrev when the Hermes group is missing", () => {
    setEnv({
      MAILERLITE_NEWSLETTER_GROUP_ID: NEWS,
      MAILERLITE_GROUP_ID: GUIDE,
    });
    assert.deepEqual(subscriberGroupIds("hermes-start"), []);
  });

  it("uses the default Nyhetsbrev id when the env var is empty", () => {
    setEnv({});
    assert.deepEqual(subscriberGroupIds("nyhetsbrev"), [NEWS]);
  });
});
