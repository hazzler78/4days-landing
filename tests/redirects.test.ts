import assert from "node:assert/strict";
import { describe, it } from "node:test";
import nextConfig from "../next.config";

describe("redirects", () => {
  it("sends /webbinarium to /webbinar permanently", async () => {
    const redirects = await nextConfig.redirects();
    for (const source of ["/webbinarium", "/webbinarium/"]) {
      const rule = redirects.find((item) => item.source === source);
      assert.ok(rule, source);
      assert.equal(rule.destination, "/webbinar");
      assert.equal(rule.permanent, true);
    }
    assert.equal(
      redirects.some((item) => item.source === "/kurser" || item.source === "/utbildning"),
      false
    );
  });
});