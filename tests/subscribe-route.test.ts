import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { POST } from "../src/app/api/subscribe/route";

const originalFetch = globalThis.fetch;
const originalToken = process.env.MAILERLITE_API_TOKEN;

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalToken === undefined) delete process.env.MAILERLITE_API_TOKEN;
  else process.env.MAILERLITE_API_TOKEN = originalToken;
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
  });
});
