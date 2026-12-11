import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { LineSet, lineset } from "../src/react";

afterEach(cleanup);

describe("LineSet", () => {
  it("wraps groups in inline-block spans with spaces only between words", () => {
    const { container } = render(
      <p>
        <LineSet>{"Hello [big world] today"}</LineSet>
      </p>,
    );
    expect(container.innerHTML).toBe(
      '<p>Hello <span style="display: inline-block;">big world</span> today</p>',
    );
  });

  it("keeps text touching a group in the group", () => {
    const { container } = render(<LineSet>{"Hello [big world], ([today])!"}</LineSet>);
    expect(container.innerHTML).toBe(
      'Hello <span style="display: inline-block;">big world,</span> <span style="display: inline-block;">(today)!</span>',
    );
  });

  it("renders the text prop, which wins over children", () => {
    const { container } = render(
      <>
        <LineSet text="Hello [big world]" />|<LineSet text="[a]">{"[b]"}</LineSet>|
        <LineSet text="">{"[c]"}</LineSet>|<LineSet text={null}>{"[d]"}</LineSet>
      </>,
    );
    expect(container.innerHTML).toBe(
      'Hello <span style="display: inline-block;">big world</span>|<span style="display: inline-block;">a</span>||' +
        '<span style="display: inline-block;">d</span>',
    );
  });

  it("drops the default style when style is null", () => {
    const { container } = render(
      <LineSet className="nowrap" style={null}>
        {"[a]"}
      </LineSet>,
    );
    expect(container.innerHTML).toBe('<span class="nowrap">a</span>');
  });

  it("supports a custom element, className and nesting", () => {
    const { container } = render(
      <LineSet as="b" className="nowrap" style={{ whiteSpace: "nowrap" }}>
        {"[a [b]]"}
      </LineSet>,
    );
    expect(container.innerHTML).toBe(
      '<b class="nowrap" style="white-space: nowrap;">a <b class="nowrap" style="white-space: nowrap;">b</b></b>',
    );
  });

  it("renders nothing for null, undefined and empty input", () => {
    for (const value of [null, undefined, ""]) {
      const { container } = render(<LineSet>{value}</LineSet>);
      expect(container.innerHTML).toBe("");
      cleanup();
    }
  });

  it("updates when the text changes", () => {
    const { container, rerender } = render(<LineSet>{"[a b] c"}</LineSet>);
    rerender(<LineSet>{"d [e]"}</LineSet>);
    expect(container.innerHTML).toBe('d <span style="display: inline-block;">e</span>');
  });

  it("accepts a component as the wrapper", () => {
    const Mark = ({ children, className }: { children?: ReactNode; className?: string }) => (
      <mark className={className}>{children}</mark>
    );
    const { container } = render(
      <LineSet as={Mark} className="g">
        {"x [y]"}
      </LineSet>,
    );
    expect(container.innerHTML).toBe('x <mark class="g">y</mark>');
  });

  it("joins strings and numbers from JSX expressions into one text", () => {
    const name = "big world";
    const count = 3;
    const { container } = render(
      <LineSet>
        Hello [{name}] and [{count} more]
      </LineSet>,
    );
    expect(container.innerHTML).toBe(
      'Hello <span style="display: inline-block;">big world</span> and <span style="display: inline-block;">3 more</span>',
    );
  });

  it("reads text inside arrays and fragments", () => {
    const { container } = render(
      <LineSet>
        {["a [b", " c]"]}
        <>
          {" d "}
          {"[e]"}
        </>
      </LineSet>,
    );
    expect(container.innerHTML).toBe(
      'a <span style="display: inline-block;">b c</span> d <span style="display: inline-block;">e</span>',
    );
  });

  it("drops booleans and null in children", () => {
    const { container } = render(
      <LineSet>
        Buy
        {false}
        {null} [today]
      </LineSet>,
    );
    expect(container.innerHTML).toBe('Buy <span style="display: inline-block;">today</span>');
  });

  it("keeps elements in place, inside and outside groups", () => {
    const { container } = render(
      <LineSet>
        Buy <b>now</b> for [only <em>$9</em> today]
      </LineSet>,
    );
    expect(container.innerHTML).toBe(
      'Buy <b>now</b> for <span style="display: inline-block;">only <em>$9</em> today</span>',
    );
  });

  it("does not read brackets inside elements", () => {
    const { container } = render(
      <LineSet>
        <b>[not a group]</b> [a group]
      </LineSet>,
    );
    expect(container.innerHTML).toBe(
      '<b>[not a group]</b> <span style="display: inline-block;">a group</span>',
    );
  });

  it("renders children that are only an element", () => {
    const { container } = render(
      <LineSet>
        <b>only an element</b>
      </LineSet>,
    );
    expect(container.innerHTML).toBe("<b>only an element</b>");
  });

  it("gives kept elements keys, so React does not warn", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <LineSet>
        {"[a "}
        <b>b</b>
        {" c] "}
        <i>d</i>
      </LineSet>,
    );
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});

describe("lineset", () => {
  it("returns a React node that renders like the component", () => {
    const { container } = render(<p>{lineset("Hello [big world] today")}</p>);
    expect(container.innerHTML).toBe(
      '<p>Hello <span style="display: inline-block;">big world</span> today</p>',
    );
  });

  it("takes the same options as the component", () => {
    const { container } = render(
      <p>{lineset("[a [b]]", { as: "b", className: "nowrap", style: null })}</p>,
    );
    expect(container.innerHTML).toBe('<p><b class="nowrap">a <b class="nowrap">b</b></b></p>');
  });

  it("accepts React children as input", () => {
    const n = 2;
    const { container } = render(<p>{lineset(<>x [{n} y]</>)}</p>);
    expect(container.innerHTML).toBe('<p>x <span style="display: inline-block;">2 y</span></p>');
  });

  it("returns null for empty input", () => {
    for (const value of [null, undefined, "", false, " ", "[]"]) expect(lineset(value)).toBeNull();
  });
});
