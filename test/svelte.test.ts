import { describe, expect, it } from "vitest";
import { render } from "svelte/server";
import { LineSet, lineset } from "../src/svelte/index.js";

const html = (props: Parameters<typeof render<typeof LineSet>>[1]["props"]) =>
  render(LineSet, { props }).body.replace(/<!--[^>]*-->/g, "");

describe("Svelte LineSet", () => {
  it("wraps groups in inline-block spans", () => {
    expect(html({ text: "Hello [big world] today" })).toBe(
      'Hello <span style="display: inline-block">big world</span> today',
    );
  });

  it("keeps text touching a group in the group", () => {
    expect(html({ text: "Hello [big world], ([today])!" })).toBe(
      'Hello <span style="display: inline-block">big world,</span> <span style="display: inline-block">(today)!</span>',
    );
  });

  it("supports a custom tag, class, null style and nesting", () => {
    expect(html({ text: "[a [b]]", as: "b", class: "nowrap", style: null })).toBe(
      '<b class="nowrap">a <b class="nowrap">b</b></b>',
    );
  });

  it("renders nothing for empty input", () => {
    for (const text of [null, undefined, ""]) expect(html({ text })).toBe("");
  });
});

describe("Svelte lineset", () => {
  it("returns an escaped HTML string that renders like the component", () => {
    expect(lineset("Fish & [chips]", { class: "nowrap" })).toBe(
      'Fish &amp; <span class="nowrap" style="display: inline-block">chips</span>',
    );
    expect(lineset("Hello [big world] today")).toBe(html({ text: "Hello [big world] today" }));
  });

  it("returns an empty string for empty text", () => {
    for (const text of [null, undefined, ""]) expect(lineset(text)).toBe("");
  });
});
