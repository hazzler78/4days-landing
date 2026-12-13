import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { POST } from "../src/app/api/subscribe/route";

const originalFetch = globalThis.fetch;
const originalToken = process.env.MAILERLITE_API_TOKEN;
const GROUP_KEYS = [
  "MAILERLITE_GROUP_ID",
  "MAILERLITE_NEWSLETTER_GROUP_ID",
  "MAILERLITE_WEBINAR_GROUP_ID",
  "MAILERLITE_LEADMAGNET_GROUP_ID",
  "MAILERLITE_HERMES_GROUP_ID",
] as const;
const originalGroups = Object.fromEntries(
  GROUP_KEYS.map((key) => [key, process.env[key]])
);

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalToken === undefined) delete process.env.MAILERLITE_API_TOKEN;
  else process.env.MAILERLITE_API_TOKEN = originalToken;
  for (const key of GROUP_KEYS) {
    const value = originalGroups[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

function mockMailerLite() {
  let sent: Record<string, unknown> = {};
  globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    sent = JSON.parse(String(init?.body ?? "{}"));
    return new Response(JSON.stringify({ data: { id: "test" } }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;
  return () => sent;
}

function post(body: string) {
  return POST(
    new Request("http://localhost/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    })
  );
}

describe("/api/subscribe", () => {
  it("returns 400 for an empty POST and does not call MailerLite", async () => {
    process.env.MAILERLITE_API_TOKEN = "test-token";
    let called = false;
    globalThis.fetch = (async () => {
      called = true;
      throw new Error("live API must not be called");
    }) as typeof fetch;

    const empty = await post("");
    assert.equal(empty.status, 400);
    const emptyJson = await post("{}");
    assert.equal(emptyJson.status, 400);
    const payload = await emptyJson.json();
    assert.equal(payload.error, "Ange en giltig e-postadress.");
    assert.equal(called, false);
  });

  it("still requires a company for other sources", async () => {
    process.env.MAILERLITE_API_TOKEN = "test-token";
    let called = false;
    globalThis.fetch = (async () => {
      called = true;
      throw new Error("live API must not be called");
    }) as typeof fetch;

    const res = await post(
      JSON.stringify({
        email: "ada@example.com",
        first_name: "Ada",
        last_name: "Lovelace",
        consent: true,
        source: "landing-4days-ai",
      })
    );
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error, "Företag krävs.");
    assert.equal(called, false);
  });

  it("accepts a webbinar signup without a company and only talks to the mocked API", async () => {
    process.env.MAILERLITE_API_TOKEN = "test-token";
    let target = "";
    let sent: { fields?: { company?: string } } = {};
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      target = String(input);
      sent = JSON.parse(String(init?.body ?? "{}"));
      return new Response(JSON.stringify({ data: { id: "test" } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    const res = await post(
      JSON.stringify({
        email: "ada@example.com",
        first_name: "Ada",
        last_name: "Lovelace",
        company: "",
        consent: true,
        source: "webbinar",
        tags: "webbinar",
      })
    );
    assert.equal(res.status, 200);
    assert.equal(target, "https://connect.mailerlite.com/api/subscribers");
    assert.equal(sent.fields?.company, undefined);
    const groups = (sent as { groups?: string[] }).groups ?? [];
    const newsletterId =
      process.env.MAILERLITE_NEWSLETTER_GROUP_ID || "204098412960810629";
    assert.equal(groups.includes(newsletterId), false);
    assert.equal(groups.includes("204098412960810629"), false);
  });

  it("maps role to roll and source to signup_source, and keeps double opt-in", async () => {
    process.env.MAILERLITE_API_TOKEN = "test-token";
    process.env.MAILERLITE_NEWSLETTER_GROUP_ID = "news-group";
    process.env.MAILERLITE_GROUP_ID = "guide-group";
    delete process.env.MAILERLITE_LEADMAGNET_GROUP_ID;
    const sentBy = mockMailerLite();

    const res = await post(
      JSON.stringify({
        email: "ada@example.com",
        first_name: "Ada",
        company: "Analytical Engines",
        role: "VD",
        consent: true,
        source: "nyhetsbrev",
        tags: "nyhetsbrev",
      })
    );
    assert.equal(res.status, 200);
    const sent = sentBy() as {
      status?: string;
      groups?: string[];
      fields?: Record<string, string>;
    };
    assert.equal(sent.status, "unconfirmed");
    assert.equal(sent.fields?.roll, "VD");
    assert.equal(sent.fields?.role, undefined);
    assert.equal(sent.fields?.signup_source, "nyhetsbrev");
    assert.equal(sent.fields?.source, undefined);
    assert.equal(sent.fields?.tags, "nyhetsbrev");
    assert.equal(sent.fields?.last_name, undefined);
    assert.deepEqual(sent.groups, ["news-group"]);
  });

  it("accepts Publiceringslistan without a company and skips the guide group", async () => {
    process.env.MAILERLITE_API_TOKEN = "test-token";
    process.env.MAILERLITE_NEWSLETTER_GROUP_ID = "news-group";
    process.env.MAILERLITE_GROUP_ID = "guide-group";
    process.env.MAILERLITE_LEADMAGNET_GROUP_ID = "lead-group";
    const sentBy = mockMailerLite();

    const res = await post(
      JSON.stringify({
        email: "ada@example.com",
        first_name: "Ada",
        consent: true,
        source: "publiceringslista",
        tags: "publiceringslista",
      })
    );
    assert.equal(res.status, 200);
    const sent = sentBy() as { groups?: string[] };
    assert.deepEqual(sent.groups?.sort(), ["lead-group", "news-group"].sort());
  });

  it("adds Nyhetsbrev for a webinar signup only when newsletter is true", async () => {
    process.env.MAILERLITE_API_TOKEN = "test-token";
    process.env.MAILERLITE_NEWSLETTER_GROUP_ID = "news-group";
    process.env.MAILERLITE_WEBINAR_GROUP_ID = "webinar-group";
    delete process.env.MAILERLITE_GROUP_ID;
    const sentBy = mockMailerLite();

    const optedOut = await post(
      JSON.stringify({
        email: "ada@example.com",
        first_name: "Ada",
        last_name: "Lovelace",
        consent: true,
        source: "webbinar",
        newsletter: false,
      })
    );
    assert.equal(optedOut.status, 200);
    assert.deepEqual((sentBy() as { groups?: string[] }).groups, [
      "webinar-group",
    ]);

    const optedIn = await post(
      JSON.stringify({
        email: "ada@example.com",
        first_name: "Ada",
        last_name: "Lovelace",
        consent: true,
        source: "webbinar",
        newsletter: true,
      })
    );
    assert.equal(optedIn.status, 200);
    assert.deepEqual(
      (sentBy() as { groups?: string[] }).groups?.sort(),
      ["news-group", "webinar-group"].sort()
    );
  });
});
