import { describe, expect, it } from "vitest";
import { renderToHtml, linesetHtml } from "../src";

describe("linesetHtml", () => {
  it("wraps groups in inline-block spans", () => {
    expect(linesetHtml("Hello [big world] today")).toBe(
      'Hello <span style="display: inline-block">big world</span> today',
    );
  });

  it("keeps text touching a group in the group", () => {
    expect(linesetHtml("Hello [big world], ([today])!")).toBe(
      'Hello <span style="display: inline-block">big world,</span> <span style="display: inline-block">(today)!</span>',
    );
  });

  it("supports a custom tag, class, null style and nesting", () => {
    expect(linesetHtml("[a [b]]", { as: "b", class: "nowrap", style: null })).toBe(
      '<b class="nowrap">a <b class="nowrap">b</b></b>',
    );
  });

  it("escapes text and attributes", () => {
    expect(linesetHtml(`<i>&</i> [x"y]`, { class: `"><script>` })).toBe(
      '&lt;i&gt;&amp;&lt;/i&gt; <span class="&quot;&gt;&lt;script&gt;" style="display: inline-block">x&quot;y</span>',
    );
  });

  it("rejects tag names that are not plain element names", () => {
    expect(() => linesetHtml("[a]", { as: "span onclick=x" })).toThrow(TypeError);
  });

  it("returns an empty string for empty input", () => {
    for (const value of [null, undefined, ""]) expect(linesetHtml(value)).toBe("");
  });

  it("keeps renderToHtml as a deprecated alias", () => {
    expect(renderToHtml).toBe(linesetHtml);
  });
});
