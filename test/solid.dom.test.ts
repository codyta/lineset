import { describe, expect, it } from "vitest";
import { createComponent, createSignal, flush } from "solid-js";
import { render } from "@solidjs/web";
import { LineSet, lineset } from "../src/solid";

describe("Solid LineSet in the browser", () => {
  it("renders groups and updates when the props change", () => {
    const [text, setText] = createSignal<string | null>("[a b] c");
    const [style, setStyle] = createSignal<string | null | undefined>(undefined);
    const el = document.createElement("div");
    const dispose = render(
      () =>
        createComponent(LineSet, {
          get children() {
            return text();
          },
          get style() {
            return style();
          },
          class: "g",
        }),
      el,
    );
    expect(el.innerHTML).toBe('<span class="g" style="display: inline-block;">a b</span> c');

    setText("d [e [f]]");
    flush();
    expect(el.innerHTML).toBe(
      'd <span class="g" style="display: inline-block;">e <span class="g" style="display: inline-block;">f</span></span>',
    );

    setStyle(null);
    flush();
    expect(el.innerHTML).toBe('d <span class="g">e <span class="g">f</span></span>');

    setText(null);
    flush();
    expect(el.innerHTML).toBe("");
    dispose();
  });

  it("updates when the text prop changes", () => {
    const [text, setText] = createSignal<string | null>("[a b] c");
    const el = document.createElement("div");
    const dispose = render(
      () =>
        createComponent(LineSet, {
          get text() {
            return text();
          },
          children: "[child]",
        }),
      el,
    );
    expect(el.innerHTML).toBe('<span style="display: inline-block;">a b</span> c');
    setText(null);
    flush();
    expect(el.innerHTML).toBe('<span style="display: inline-block;">child</span>');
    dispose();
  });

  it("keeps elements in place, inside and outside groups, and doesn't read brackets in them", () => {
    const [price, setPrice] = createSignal("$9");
    const el = document.createElement("div");
    const strong = () => {
      const node = document.createElement("strong");
      node.textContent = "[x]";
      return node;
    };
    const dispose = render(
      () =>
        createComponent(LineSet, {
          get children() {
            const b = document.createElement("b");
            b.textContent = price();
            return ["Buy [only ", b, " today] ", strong()];
          },
        }),
      el,
    );
    expect(el.innerHTML).toBe('Buy <span style="display: inline-block;">only <b>$9</b> today</span> <strong>[x]</strong>');

    setPrice("$5");
    flush();
    expect(el.innerHTML).toBe('Buy <span style="display: inline-block;">only <b>$5</b> today</span> <strong>[x]</strong>');
    dispose();
  });

  it("lineset re-renders when called inside a reactive expression", () => {
    const [text, setText] = createSignal("[a b] c");
    const el = document.createElement("div");
    // Equivalent of `{lineset(text(), ...)}` in JSX: the compiler wraps the expression in a function.
    const dispose = render(() => (() => lineset(text(), { class: "g" })) as unknown as Element, el);
    expect(el.innerHTML).toBe('<span class="g" style="display: inline-block;">a b</span> c');
    setText("d [e]");
    flush();
    expect(el.innerHTML).toBe('d <span class="g" style="display: inline-block;">e</span>');
    dispose();
  });
});
