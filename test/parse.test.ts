import { describe, expect, it } from "vitest";
import { parseBrackets, parseParts, type Node } from "../src/parse";

const t = (value: string): Node => ({ type: "text", value });
const g = (...children: Node[]): Node => ({ type: "group", children });

describe("parseBrackets", () => {
  it("returns plain words as one text node", () => {
    expect(parseBrackets("Hello big world")).toEqual([t("Hello big world")]);
  });

  it("wraps one group", () => {
    expect(parseBrackets("Hello [big world] today")).toEqual([
      t("Hello "),
      g(t("big world")),
      t(" today"),
    ]);
  });

  it("handles nested groups", () => {
    expect(parseBrackets("a [b [c d] e] f")).toEqual([
      t("a "),
      g(t("b "), g(t("c d")), t(" e")),
      t(" f"),
    ]);
  });

  it("returns an empty array for empty or whitespace-only input", () => {
    expect(parseBrackets("")).toEqual([]);
    expect(parseBrackets("   ")).toEqual([]);
    expect(parseBrackets("[ ]")).toEqual([]);
  });

  it("keeps an unmatched [ as literal text", () => {
    expect(parseBrackets("a [b c")).toEqual([t("a [b c")]);
    expect(parseBrackets("[a [b] c")).toEqual([t("[a "), g(t("b")), t(" c")]);
  });

  it("keeps an unmatched ] as literal text and does not drop the rest", () => {
    expect(parseBrackets("a ] b [c] d")).toEqual([
      t("a ] b "),
      g(t("c")),
      t(" d"),
    ]);
    expect(parseBrackets("[a] b] c")).toEqual([g(t("a")), t(" b] c")]);
  });

  it("collapses repeated whitespace and trims the edges", () => {
    expect(parseBrackets("  a   b \n\t[  c   d  ]   e  ")).toEqual([
      t("a b "),
      g(t("c d")),
      t(" e"),
    ]);
  });

  it("moves text that touches a group into it, so a line can't break between them", () => {
    expect(parseBrackets("(see [page 3])")).toEqual([t("(see "), g(t("page 3)"))]);
    expect(parseBrackets("Hello [big world], today")).toEqual([t("Hello "), g(t("big world,")), t(" today")]);
    expect(parseBrackets('He said "[on sale]!" twice')).toEqual([t("He said "), g(t('"on sale!"')), t(" twice")]);
    expect(parseBrackets("[New York]'s $[9.99] [50]% off")).toEqual([
      g(t("New York's")),
      t(" "),
      g(t("$9.99")),
      t(" "),
      g(t("50%")),
      t(" off"),
    ]);
    expect(parseBrackets("un[believable] news")).toEqual([g(t("unbelievable")), t(" news")]);
  });

  it("moves touching text into a nested group, and between groups to the first", () => {
    expect(parseBrackets("[a [b c], d]")).toEqual([g(t("a "), g(t("b c,")), t(" d"))]);
    expect(parseBrackets("[a],[b]")).toEqual([g(t("a,")), g(t("b"))]);
  });

  it("moves only punctuation from scripts written without spaces", () => {
    expect(parseBrackets("「[東京タワー]」に行く")).toEqual([g(t("「東京タワー」")), t("に行く")]);
    expect(parseBrackets("ไป[กรุงเทพ]ครับ")).toEqual([t("ไป"), g(t("กรุงเทพ")), t("ครับ")]);
  });

  it("drops empty groups without doubling spaces", () => {
    expect(parseBrackets("a [] b")).toEqual([t("a b")]);
  });

  it("treats \\[ and \\] as literal brackets", () => {
    expect(parseBrackets("a \\[sic\\] b")).toEqual([t("a [sic] b")]);
    expect(parseBrackets("[see \\[1\\]] now")).toEqual([g(t("see [1]")), t(" now")]);
  });

  it("does not let an escaped bracket close or open a group", () => {
    expect(parseBrackets("[a \\] b]")).toEqual([g(t("a ] b"))]);
    expect(parseBrackets("\\[a] b")).toEqual([t("[a] b")]);
  });

  it("keeps a backslash that is not before a bracket", () => {
    expect(parseBrackets("C:\\Users [a b]")).toEqual([t("C:\\Users "), g(t("a b"))]);
    expect(parseBrackets("a\\\\[b]")).toEqual([t("a\\[b]")]);
  });

  it("handles very deep nesting without overflowing the stack", () => {
    const depth = 100_000;
    let node = parseBrackets("[".repeat(depth) + "x" + "]".repeat(depth))[0];
    for (let i = 1; i < depth; i++) {
      if (node?.type !== "group") throw new Error(`expected a group at depth ${i}`);
      node = node.children[0];
    }
    expect(node).toEqual(g(t("x")));
  });
});

describe("parseParts", () => {
  const item = { id: 1 };

  it("keeps non-string parts whole and in place", () => {
    expect(parseParts(["Buy ", item, " [only ", item, " today]"])).toEqual([
      { type: "text", value: "Buy " },
      { type: "item", value: item },
      { type: "text", value: " " },
      {
        type: "group",
        children: [
          { type: "text", value: "only " },
          { type: "item", value: item },
          { type: "text", value: " today" },
        ],
      },
    ]);
  });

  it("joins strings across parts before matching brackets", () => {
    expect(parseParts(["a [b", " c]"])).toEqual(parseBrackets("a [b c]"));
  });

  it("trims whitespace only next to group and text edges, not items", () => {
    expect(parseParts(["  [ ", item, " ]  "])).toEqual([
      { type: "group", children: [{ type: "item", value: item }] },
    ]);
  });

  it("moves touching text into a group that ends in an item, but never moves an item", () => {
    expect(parseParts(["([", item, "]),"])).toEqual([
      {
        type: "group",
        children: [
          { type: "text", value: "(" },
          { type: "item", value: item },
          { type: "text", value: ")," },
        ],
      },
    ]);
    expect(parseParts(["[a b]", item, "!"])).toEqual([
      { type: "group", children: [{ type: "text", value: "a b" }] },
      { type: "item", value: item },
      { type: "text", value: "!" },
    ]);
  });

  it("stops at any whitespace when keeping whitespace", () => {
    expect(parseParts(["x[a b],\n\tc"], { keepWhitespace: true })).toEqual([
      { type: "group", children: [{ type: "text", value: "xa b," }] },
      { type: "text", value: "\n\tc" },
    ]);
  });

  it("is not confused by the placeholder character in text", () => {
    expect(parseParts(["\uFFFC [", item, "]"])).toEqual([
      { type: "text", value: "\uFFFC " },
      { type: "group", children: [{ type: "item", value: item }] },
    ]);
  });
});
