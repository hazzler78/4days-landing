import assert from "node:assert/strict";
import { describe, it } from "node:test";
import nextConfig from "../next.config";

describe("redirects", () => {
  it("sends old webinar paths to /webbinar permanently", async () => {
    const redirects = await nextConfig.redirects();
    for (const source of [
      "/webbinarium",
      "/webbinarium/",
      "/kurser",
      "/kurser/",
      "/utbildning",
      "/utbildning/",
    ]) {
      const rule = redirects.find((item) => item.source === source);
      assert.ok(rule, source);
      assert.equal(rule.destination, "/webbinar");
      assert.equal(rule.permanent, true);
    }
  });
});