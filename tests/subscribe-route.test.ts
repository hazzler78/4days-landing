import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { POST } from "../src/app/api/subscribe/route";

const originalFetch = globalThis.fetch;

const ENV_KEYS = [
  "MAILERLITE_API_TOKEN",
  "MAILERLITE_GROUP_ID",
  "MAILERLITE_NEWSLETTER_GROUP_ID",
  "MAILERLITE_WEBINAR_GROUP_ID",
  "MAILERLITE_HERMES_GROUP_ID",
  "MAILERLITE_LEADMAGNET_GROUP_ID",
] as const;

const originalEnv = Object.fromEntries(
  ENV_KEYS.map((key) => [key, process.env[key]])
);

function restoreEnv() {
  for (const key of ENV_KEYS) {
    const value = originalEnv[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  restoreEnv();
});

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
    process.env.MAILERLITE_WEBINAR_GROUP_ID = "206690148181608337";
    delete process.env.MAILERLITE_GROUP_ID;
    delete process.env.MAILERLITE_NEWSLETTER_GROUP_ID;
    let target = "";
    let sent: {
      groups?: string[];
      fields?: Record<string, string>;
    } = {};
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
        role: "VD",
        consent: true,
        source: "webbinar",
        tags: "webbinar",
      })
    );
    assert.equal(res.status, 200);
    assert.equal(target, "https://connect.mailerlite.com/api/subscribers");
    assert.equal(sent.fields?.company, undefined);
    assert.equal(sent.fields?.roll, "VD");
    assert.equal(sent.fields?.role, undefined);
    assert.equal(sent.fields?.signup_source, "webbinar");
    assert.equal(sent.fields?.source, undefined);
    assert.equal(sent.fields?.tags, "webbinar");
    assert.deepEqual(sent.groups, ["206690148181608337"]);
  });

  it("adds Nyhetsbrev on a webinar signup only when newsletter is true", async () => {
    process.env.MAILERLITE_API_TOKEN = "test-token";
    process.env.MAILERLITE_WEBINAR_GROUP_ID = "206690148181608337";
    delete process.env.MAILERLITE_NEWSLETTER_GROUP_ID;
    let sent: { groups?: string[] } = {};
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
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
        consent: true,
        source: "webbinar",
        newsletter: true,
      })
    );
    assert.equal(res.status, 200);
    assert.deepEqual(sent.groups, [
      "206690148181608337",
      "204098412960810629",
    ]);
  });

  it("accepts nyhetsbrev without company or last name and skips the landing group", async () => {
    process.env.MAILERLITE_API_TOKEN = "test-token";
    process.env.MAILERLITE_GROUP_ID = "landing-group";
    process.env.MAILERLITE_LEADMAGNET_GROUP_ID = "206690149915952170";
    delete process.env.MAILERLITE_NEWSLETTER_GROUP_ID;
    let sent: { groups?: string[]; fields?: Record<string, string> } = {};
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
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
        consent: true,
        source: "nyhetsbrev",
        tags: "nyhetsbrev",
        role: "VD",
      })
    );
    assert.equal(res.status, 200);
    assert.equal(sent.fields?.last_name, undefined);
    assert.equal(sent.fields?.company, undefined);
    assert.equal(sent.fields?.roll, "VD");
    assert.equal(sent.fields?.signup_source, "nyhetsbrev");
    assert.equal(sent.fields?.source, undefined);
    assert.deepEqual(sent.groups, ["204098412960810629"]);
  });

  it("puts publiceringslista in the lead magnet group and Nyhetsbrev", async () => {
    process.env.MAILERLITE_API_TOKEN = "test-token";
    process.env.MAILERLITE_GROUP_ID = "landing-group";
    process.env.MAILERLITE_LEADMAGNET_GROUP_ID = "206690149915952170";
    delete process.env.MAILERLITE_NEWSLETTER_GROUP_ID;
    let sent: { groups?: string[]; fields?: Record<string, string> } = {};
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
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
        consent: true,
        source: "publiceringslista",
        tags: "publiceringslista",
      })
    );
    assert.equal(res.status, 200);
    assert.equal(sent.fields?.signup_source, "publiceringslista");
    assert.deepEqual(sent.groups, [
      "206690149915952170",
      "204098412960810629",
    ]);
    assert.equal(sent.groups?.includes("landing-group"), false);
  });

  it("does not put a webinar signup in Nyhetsbrev when the webinar group env is missing", async () => {
    process.env.MAILERLITE_API_TOKEN = "test-token";
    delete process.env.MAILERLITE_WEBINAR_GROUP_ID;
    delete process.env.MAILERLITE_NEWSLETTER_GROUP_ID;
    process.env.MAILERLITE_GROUP_ID = "landing-group";
    let sent: { groups?: string[] } = {};
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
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
        consent: true,
        source: "webbinar",
      })
    );
    assert.equal(res.status, 200);
    assert.equal(sent.groups, undefined);
  });
});
