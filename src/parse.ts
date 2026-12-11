export interface TextNode {
  type: "text";
  value: string;
}

export interface GroupNode {
  type: "group";
  children: Node[];
}

export type Node = TextNode | GroupNode;

/** Something other than text, such as a framework element, kept whole and in place. */
export interface ItemNode<T> {
  type: "item";
  value: T;
}

/** A group whose children can include items. */
export interface MixedGroupNode<T> {
  type: "group";
  children: MixedNode<T>[];
}

/** A node from {@link parseParts}: text, a group, or an item passed through untouched. */
export type MixedNode<T> = TextNode | ItemNode<T> | MixedGroupNode<T>;

const WHITESPACE = /[ \t\n\r\f\v]+/g;

/**
 * Parse text with square-bracket groups into a tree.
 *
 * - `[...]` becomes a group; groups can nest.
 * - Brackets without a partner (`a ] b`, `a [ b`) are kept as literal text.
 * - Runs of whitespace collapse to a single space, and whitespace at the start
 *   and end of the input and of each group is dropped.
 * - Text touching a group with no space between moves into the group, so a
 *   line can't break between them: `(see [p. 3])` becomes `(see ` and the
 *   group `p. 3)`. In scripts written without spaces, such as Japanese, only
 *   punctuation moves.
 * - Empty groups (`[]`, `[  ]`) are removed.
 * - `\[` and `\]` are literal brackets: they never open or close a group, and
 *   the backslash is removed. A backslash before anything else is kept as is.
 */
export function parseBrackets(input: string): Node[] {
  return parseParts<never>([input]) as Node[];
}

/**
 * Like {@link parseBrackets}, for text with other things mixed in, such as
 * elements. Strings are joined and parsed as one text; every other part is
 * kept whole as an `item` node at its place, so a group can contain it but
 * brackets inside it are not read. Whitespace is collapsed and trimmed within
 * text only, so the space between a word and an item is kept; with
 * `keepWhitespace` it is left exactly as written, except at a group's edges.
 */
export function parseParts<T>(
  parts: readonly (string | T)[],
  { keepWhitespace = false }: { keepWhitespace?: boolean } = {},
): MixedNode<T>[] {
  // Each item stands in the joined text as one placeholder character. Items are
  // found by position, not by that character, so text containing it is safe.
  let input = "";
  const items = new Map<number, T>();
  for (const part of parts) {
    if (typeof part === "string") input += part;
    else {
      items.set(input.length, part);
      input += "\uFFFC";
    }
  }

  const pairs = matchBrackets(input);
  // An explicit stack instead of recursion, so deep nesting can't overflow the call stack.
  const stack: { nodes: MixedNode<T>[]; end: number }[] = [{ nodes: [], end: -1 }];
  let start = 0;

  for (let i = 0; i < input.length; i++) {
    const top = stack[stack.length - 1]!;
    if (i === top.end) {
      pushText(top.nodes, input.slice(start, i));
      stack.pop();
      stack[stack.length - 1]!.nodes.push({
        type: "group",
        children: attachTouching(normalize(top.nodes, keepWhitespace, true)),
      });
      start = i + 1;
      continue;
    }
    if (items.has(i)) {
      pushText(top.nodes, input.slice(start, i));
      top.nodes.push({ type: "item", value: items.get(i)! });
      start = i + 1;
      continue;
    }
    const close = pairs.get(i);
    if (close !== undefined) {
      pushText(top.nodes, input.slice(start, i));
      stack.push({ nodes: [], end: close });
      start = i + 1;
    }
  }

  const root = stack[0]!.nodes;
  pushText(root, input.slice(start));
  return attachTouching(normalize(root, keepWhitespace));
}

/**
 * Characters in scripts written without spaces between words, such as Chinese,
 * Japanese and Thai. A line can break between any two of them, so they don't
 * join a group they touch; their punctuation (`「」、。`) does.
 */
const NO_SPACE_SCRIPTS =
  "\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Bopomofo}" +
  "\\p{Script=Thai}\\p{Script=Lao}\\p{Script=Khmer}\\p{Script=Myanmar}";
const TOUCHING_BEFORE = new RegExp(`[^\\s${NO_SPACE_SCRIPTS}]+$`, "u");
const TOUCHING_AFTER = new RegExp(`^[^\\s${NO_SPACE_SCRIPTS}]+`, "u");

/**
 * Move text that touches a group, with no space between, into the group:
 * `[a b],` becomes `[a b,]` and `"[a b]"` becomes `["a b"]`. A browser can
 * break a line on either side of an inline-block, even before a comma, so
 * text left outside could end up on another line than the group it touches.
 * Only the groups directly in `nodes` are changed: nested groups were handled
 * when they closed, which keeps this free of recursion.
 */
function attachTouching<T>(nodes: MixedNode<T>[]): MixedNode<T>[] {
  for (let i = 0; i < nodes.length; i++) {
    const group = nodes[i]!;
    if (group.type !== "group") continue;

    const before = nodes[i - 1];
    const lead = before?.type === "text" ? TOUCHING_BEFORE.exec(before.value)?.[0] : undefined;
    if (before?.type === "text" && lead) {
      before.value = before.value.slice(0, -lead.length);
      const first = group.children[0];
      if (first?.type === "text") first.value = lead + first.value;
      else group.children.unshift({ type: "text", value: lead });
    }

    const after = nodes[i + 1];
    const tail = after?.type === "text" ? TOUCHING_AFTER.exec(after.value)?.[0] : undefined;
    if (after?.type === "text" && tail) {
      after.value = after.value.slice(tail.length);
      const last = group.children[group.children.length - 1];
      if (last?.type === "text") last.value += tail;
      else group.children.push({ type: "text", value: tail });
    }
  }
  return nodes.filter((node) => node.type !== "text" || node.value !== "");
}

const ESCAPED_BRACKET = /\\([[\]])/g;

function pushText<T>(nodes: MixedNode<T>[], value: string): void {
  if (value) nodes.push({ type: "text", value: value.replace(ESCAPED_BRACKET, "$1") });
}

/**
 * Map each matched `[` index to the index of its `]`. Unmatched and escaped
 * (`\[`, `\]`) brackets are left out, and so are the places in `skip`.
 */
export function matchBrackets(input: string, skip?: ReadonlySet<number>): Map<number, number> {
  const pairs = new Map<number, number>();
  const open: number[] = [];
  for (let i = 0; i < input.length; i++) {
    if (input[i] === "\\" && (input[i + 1] === "[" || input[i + 1] === "]")) i++;
    else if (skip?.has(i)) continue;
    else if (input[i] === "[") open.push(i);
    else if (input[i] === "]" && open.length > 0) pairs.set(open.pop()!, i);
  }
  return pairs;
}

function normalize<T>(nodes: MixedNode<T>[], keepWhitespace: boolean, inGroup = false): MixedNode<T>[] {
  const out: MixedNode<T>[] = [];
  for (const node of nodes) {
    if (node.type === "group") {
      if (node.children.length > 0) out.push(node);
      continue;
    }
    if (node.type === "item") {
      out.push(node);
      continue;
    }
    const last = out[out.length - 1];
    if (last?.type === "text") last.value += node.value;
    else out.push({ type: "text", value: node.value });
  }

  if (!keepWhitespace) {
    for (const node of out) {
      if (node.type === "text") node.value = node.value.replace(WHITESPACE, " ");
    }
  }
  // With `keepWhitespace`, only a group's edges are trimmed, never the text around groups.
  if (keepWhitespace && !inGroup) return out.filter((node) => node.type !== "text" || node.value !== "");
  const first = out[0];
  if (first?.type === "text") first.value = first.value.trimStart();
  const last = out[out.length - 1];
  if (last?.type === "text") last.value = last.value.trimEnd();

  return out.filter((node) => node.type !== "text" || node.value !== "");
}
