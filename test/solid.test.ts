import { describe, expect, it } from "vitest";
import { createComponent } from "solid-js";
import { renderToString } from "@solidjs/web";
import { LineSet, lineset, type LineSetProps } from "../src/solid";

const ssr = (props: LineSetProps) => renderToString(() => createComponent(LineSet, props));

describe("Solid LineSet", () => {
  it("wraps groups in inline-block spans", () => {
    expect(ssr({ children: "Hello [big world] today" })).toMatch(
      /^Hello <span _hk=\S+ style="display:inline-block">big world<\/span> today$/,
    );
  });

  it("keeps text touching a group in the group", () => {
    expect(ssr({ children: "Hello [big world], ([today])!" }).replace(/ _hk=\S+/g, "")).toBe(
      'Hello <span style="display:inline-block">big world,</span> <span style="display:inline-block">(today)!</span>',
    );
  });

  it("renders the text prop, which wins over children", () => {
    const strip = (html: string) => html.replace(/ _hk=\S+/g, "");
    expect(strip(ssr({ text: "Hello [big world]" }))).toBe('Hello <span style="display:inline-block">big world</span>');
    expect(strip(ssr({ text: "[a]", children: "[b]" }))).toBe('<span style="display:inline-block">a</span>');
    expect(ssr({ text: "", children: "[b]" })).toBe("");
    expect(strip(ssr({ text: null, children: "[b]" }))).toBe('<span style="display:inline-block">b</span>');
  });

  it("joins strings and numbers in children into one text", () => {
    const html = ssr({ children: ["Hello [", "big ", 2, "] ", null, false, "world"] as never });
    expect(html.replace(/ _hk=\S+/g, "")).toBe('Hello <span style="display:inline-block">big 2</span> world');
  });

  it("supports a custom element, class, null style and nesting", () => {
    const html = ssr({ children: "[a [b]]", as: "b", class: "nowrap", style: null });
    expect(html.replace(/ _hk=\S+/g, "")).toBe('<b class="nowrap">a <b class="nowrap">b</b></b>');
  });

  it("renders nothing for empty input", () => {
    for (const children of [null, undefined, ""]) expect(ssr({ children })).toBe("");
  });
});

describe("Solid lineset", () => {
  it("returns an element that renders like the component", () => {
    expect(renderToString(() => lineset("Hello [big world] today"))).toMatch(
      /^Hello <span _hk=\S+ style="display:inline-block">big world<\/span> today$/,
    );
  });

  it("takes as, class and style options", () => {
    const html = renderToString(() => lineset("[a [b]]", { as: "b", class: "nowrap", style: null }));
    expect(html.replace(/ _hk=\S+/g, "")).toBe('<b class="nowrap">a <b class="nowrap">b</b></b>');
  });

  it("returns null for empty text", () => {
    for (const value of [null, undefined, ""]) expect(lineset(value)).toBeNull();
  });
});
