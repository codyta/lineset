/**
 * The rehype plugin for markdown.
 *
 * @module lineset/rehype
 */
import { liftCrossingGroups, SPLITTABLE, type TreeOps } from "./overlap";
import { parseParts, type MixedNode } from "./parse";

export interface RehypeLinesetOptions {
  /** Tag name used to wrap each group. Defaults to `"span"`. */
  as?: string;
  /** Class for each group wrapper. */
  class?: string;
  /**
   * Style attribute for each group wrapper. Defaults to `"display: inline-block"`.
   * Pass `null` to leave styling entirely to `class`.
   */
  style?: string | null;
}

/**
 * The parts of a hast node this plugin reads. Kept structural, so the package
 * needs no `@types/hast`, and any hast or MDX tree fits.
 */
export interface HastNode {
  type: string;
  children?: HastNode[];
}

/** The part of a vfile the plugin uses to report warnings. */
interface VFileLike {
  message(reason: string): unknown;
}

interface HastText extends HastNode {
  type: "text";
  value: string;
}

interface HastElement extends HastNode {
  type: "element";
  tagName: string;
  properties: Record<string, unknown>;
  children: HastNode[];
}

/** Elements whose text is code or not text at all, left exactly as they are. */
const SKIP = new Set(["code", "pre", "kbd", "samp", "script", "style", "textarea", "svg", "math"]);

const TAG_NAME = /^[a-zA-Z][a-zA-Z0-9-]*$/;
const ESCAPED_BRACKET = /\\[[\]]/;

/**
 * A rehype plugin that wraps every `[bracketed phrase]` in the tree in an
 * element (an inline-block span by default), so it moves to the next line as
 * one unit. Use it after `remark-rehype`, so markdown links and references are
 * already resolved and only leftover brackets are read.
 *
 * A group can contain inline elements such as `<em>`. When a group starts in one
 * element and ends in another, as in `**a [b** c]`, formatting elements such as
 * `<strong>` and `<em>` are split at the bracket so the group fits; when a link or
 * another element that can't be split is in the way, the brackets stay as text
 * and a warning is added to the file. Code, `<pre>`, `<script>`, `<style>` and
 * similar elements are left alone.
 */
export default function rehypeLineset(options: RehypeLinesetOptions = {}) {
  const { as = "span", class: className, style = "display: inline-block" } = options;
  if (!TAG_NAME.test(as)) throw new TypeError(`lineset: invalid tag name ${JSON.stringify(as)}`);

  const properties: Record<string, unknown> = {};
  if (className) properties.className = className.split(/\s+/).filter(Boolean);
  if (style) properties.style = style;

  const toHast = (nodes: MixedNode<HastNode>[]): HastNode[] =>
    nodes.map((node): HastNode => {
      if (node.type === "text") return { type: "text", value: node.value } as HastText;
      if (node.type === "item") return node.value;
      return {
        type: "element",
        tagName: as,
        properties: { ...properties },
        children: toHast(node.children),
      } as HastElement;
    });

  const visit = (parent: HastNode): void => {
    const children = parent.children;
    if (!children) return;
    for (const child of children) {
      if (child.type === "element" && SKIP.has((child as HastElement).tagName)) continue;
      visit(child);
    }

    // Leave the children untouched unless there is something to change, so
    // whitespace and positions in text without brackets stay as they were.
    const texts = children.filter((child): child is HastText => child.type === "text");
    if (!texts.some((text) => text.value.includes("[") || text.value.includes("]"))) return;

    const parts = children.map((child) => (child.type === "text" ? (child as HastText).value : child));
    // Whitespace is kept as written: this may be the inside of an inline element,
    // whose edge spaces separate it from the words around it.
    const nodes = parseParts<HastNode>(parts, { keepWhitespace: true });
    const hasEscape = texts.some((text) => ESCAPED_BRACKET.test(text.value));
    if (!hasEscape && !nodes.some((node) => node.type === "group")) return;

    parent.children = toHast(nodes);
  };

  return (tree: HastNode, file?: VFileLike): void => {
    if (tree.children) {
      tree.children = liftCrossingGroups(tree.children, HAST, file && ((message) => void file.message(message)));
    }
    visit(tree);
  };
}

export { rehypeLineset };

const HAST: TreeOps<HastNode, HastElement> = {
  text: (node) => (node.type === "text" ? (node as HastText).value : undefined),
  makeText: (value) => ({ type: "text", value }) as HastText,
  element: (node) =>
    node.type === "element" && !SKIP.has((node as HastElement).tagName) ? (node as HastElement) : undefined,
  children: (element) => element.children,
  setChildren: (element, children) => {
    element.children = children;
  },
  clone: (element, children) => ({ ...element, properties: { ...element.properties }, children }),
  splittable: (element) => SPLITTABLE.has(element.tagName) && element.properties.id == null,
  name: (element) => element.tagName,
};
