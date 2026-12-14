import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  isHermesSource,
  subscriberGroupIds,
} from "../src/lib/server/subscriber-groups";

const NEWSLETTER = "204098412960810629";
const WEBINAR = "206690148181608337";
const LEADMAGNET = "206690149915952170";
const HERMES = "111";
const LANDING = "222";

const ENV_KEYS = [
  "MAILERLITE_GROUP_ID",
  "MAILERLITE_NEWSLETTER_GROUP_ID",
  "MAILERLITE_WEBINAR_GROUP_ID",
  "MAILERLITE_HERMES_GROUP_ID",
  "MAILERLITE_LEADMAGNET_GROUP_ID",
] as const;

const original = Object.fromEntries(
  ENV_KEYS.map((key) => [key, process.env[key]])
);

function clearGroups() {
  for (const key of ENV_KEYS) delete process.env[key];
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    const value = original[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("subscriber groups", () => {
  it("puts a webinar signup only in the webinar group", () => {
    clearGroups();
    process.env.MAILERLITE_WEBINAR_GROUP_ID = WEBINAR;
    process.env.MAILERLITE_GROUP_ID = LANDING;
    assert.deepEqual(subscriberGroupIds("webbinar"), [WEBINAR]);
    assert.deepEqual(subscriberGroupIds("webbinar", { newsletter: false }), [
      WEBINAR,
    ]);
  });

  it("adds Nyhetsbrev for a webinar signup only when the box is checked", () => {
    clearGroups();
    process.env.MAILERLITE_WEBINAR_GROUP_ID = WEBINAR;
    assert.deepEqual(subscriberGroupIds("webbinar", { newsletter: true }), [
      WEBINAR,
      NEWSLETTER,
    ]);
  });

  it("does not fall back to Nyhetsbrev when the webinar group env is missing", () => {
    clearGroups();
    process.env.MAILERLITE_GROUP_ID = LANDING;
    assert.deepEqual(subscriberGroupIds("webbinar"), []);
    assert.deepEqual(subscriberGroupIds("webbinar", { newsletter: false }), []);
  });

  it("still adds Nyhetsbrev when the box is checked and the webinar env is missing", () => {
    clearGroups();
    assert.deepEqual(subscriberGroupIds("webbinar", { newsletter: true }), [
      NEWSLETTER,
    ]);
  });

  it("keeps Hermes sources on the Hermes group plus Nyhetsbrev", () => {
    clearGroups();
    process.env.MAILERLITE_HERMES_GROUP_ID = HERMES;
    process.env.MAILERLITE_WEBINAR_GROUP_ID = WEBINAR;
    process.env.MAILERLITE_GROUP_ID = LANDING;

    for (const source of [
      "hermes-start",
      "hermes-guide",
      "vad-ar-en-ai-agent",
      "article-agent-vad-ar-en-ai-agent",
    ]) {
      assert.equal(isHermesSource(source), true);
      assert.deepEqual(subscriberGroupIds(source), [HERMES, NEWSLETTER]);
      assert.deepEqual(subscriberGroupIds(source, { newsletter: false }), [
        HERMES,
        NEWSLETTER,
      ]);
    }
  });

  it("uses the landing group for Hermes when its own env is missing, not Nyhetsbrev alone", () => {
    clearGroups();
    process.env.MAILERLITE_GROUP_ID = LANDING;
    process.env.MAILERLITE_WEBINAR_GROUP_ID = WEBINAR;
    assert.equal(isHermesSource("hermes-start"), true);
    assert.deepEqual(subscriberGroupIds("hermes-start"), [LANDING, NEWSLETTER]);
    assert.equal(subscriberGroupIds("hermes-start").includes(WEBINAR), false);
  });

  it("does not treat the webinar source as Hermes", () => {
    assert.equal(isHermesSource("webbinar"), false);
    assert.equal(isHermesSource("nyhetsbrev"), false);
    assert.equal(isHermesSource("publiceringslista"), false);
    assert.equal(isHermesSource("landing-4days-ai"), false);
  });

  it("puts nyhetsbrev only in Nyhetsbrev", () => {
    clearGroups();
    process.env.MAILERLITE_GROUP_ID = LANDING;
    process.env.MAILERLITE_LEADMAGNET_GROUP_ID = LEADMAGNET;
    process.env.MAILERLITE_WEBINAR_GROUP_ID = WEBINAR;
    assert.deepEqual(subscriberGroupIds("nyhetsbrev"), [NEWSLETTER]);
  });

  it("puts publiceringslista in the lead magnet group and Nyhetsbrev, not the landing group", () => {
    clearGroups();
    process.env.MAILERLITE_LEADMAGNET_GROUP_ID = LEADMAGNET;
    process.env.MAILERLITE_GROUP_ID = LANDING;
    assert.deepEqual(subscriberGroupIds("publiceringslista"), [
      LEADMAGNET,
      NEWSLETTER,
    ]);
  });

  it("omits a missing lead magnet id and still adds Nyhetsbrev", () => {
    clearGroups();
    process.env.MAILERLITE_GROUP_ID = LANDING;
    assert.deepEqual(subscriberGroupIds("publiceringslista"), [NEWSLETTER]);
  });

  it("keeps landing signups in the guide group and Nyhetsbrev", () => {
    clearGroups();
    process.env.MAILERLITE_GROUP_ID = LANDING;
    assert.deepEqual(subscriberGroupIds("landing-4days-ai"), [
      LANDING,
      NEWSLETTER,
    ]);
  });

  it("honours a configured newsletter group id", () => {
    clearGroups();
    process.env.MAILERLITE_NEWSLETTER_GROUP_ID = "999, 888";
    assert.deepEqual(subscriberGroupIds("nyhetsbrev"), ["999", "888"]);
  });
});
