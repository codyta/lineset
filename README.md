# lineset

Keep phrases together on one line. Put square brackets around a phrase and it is wrapped in an inline-block element, so it moves to the next line as one unit instead of breaking in the middle. Works with React, Vue, Solid, Svelte and Astro, in markdown, or as a plain HTML string.

```tsx
<LineSet>{"Hello [big world] today"}</LineSet>
// → Hello <span style="display: inline-block">big world</span> today
```

Useful for headings and short copy where a line break would split a name, a price, or a phrase that should read as one unit.

> **Renamed from wordhug.** Replace `wordhug` with `lineset` in your dependencies and imports, `WordHug` with `LineSet`, and the `wordhug…` functions with `lineset…` (`rehypeWordhug` is now `rehypeLineset`). Nothing else changed.

## Why

lineset started with Vietnamese. Many Vietnamese words are compounds of several syllables written with spaces between them, like *ăn mặc* (to dress), *học sinh* (student) or *Hà Nội*. To a browser every syllable is a separate word, so a line can break in the middle of one, even in a nicely balanced heading:

```
Mẹo chọn đồ giúp bạn ăn
mặc đẹp hơn mỗi ngày
```

"Outfit tips to help you dress better every day" now opens with *Mẹo chọn đồ giúp bạn ăn*, "outfit tips to help you eat". A bad break doesn't just look untidy; it can change what the sentence says.

Content writers and designers usually know exactly where a line should and shouldn't break. The common fix has been a hard `<br />`, but that:

- **mixes presentation into content:** a visual choice becomes part of the text's markup and meaning;
- **fits only one layout:** a break placed for a wide screen lands in the wrong spot on a phone;
- **makes copying messy:** copied text picks up stray line breaks.

lineset flips the approach: instead of saying where to break, you mark what belongs together. The text still wraps naturally at any width, just never inside a group:

```tsx
<LineSet>{"Mẹo chọn đồ giúp bạn [ăn mặc] đẹp hơn mỗi ngày"}</LineSet>
```

```
Mẹo chọn đồ giúp bạn
ăn mặc đẹp hơn mỗi ngày
```

It works with `text-wrap: balance` too: the browser still balances the lines, treating each group as a single word.

The same applies in any language: names, prices, dates and short phrases that read as one unit.

## Install

```bash
npm install lineset
```

Each framework is an optional peer dependency; install only the one you use.

| Framework | Import from      | Peer dependency               | Text goes in   |
| --------- | ---------------- | ----------------------------- | -------------- |
| React     | `lineset/react`  | `react` 18+                   | `children` or `text` prop |
| Vue       | `lineset/vue`    | `vue` 3.3+                    | default slot or `text` prop |
| Solid     | `lineset/solid`  | `solid-js` and `@solidjs/web` 2+ | `children` or `text` prop |
| Svelte    | `lineset/svelte` | `svelte` 5+                   | `text` prop    |
| Astro     | `lineset/astro`  | –                             | children or `text` prop |
| None      | `lineset`        | –                             | `linesetHtml` |
| Rich text JSON | `lineset`   | –                             | `linesetRichText` |
| Markdown  | `lineset/rehype` | –                             | markdown text |

### Upgrading from 0.1

The React component moved to its own subpath. Change the import:

```diff
- import { LineSet } from "lineset";
+ import { LineSet } from "lineset/react";
```

`parseBrackets` is still imported from `lineset`.

## Usage

### React

```tsx
import { LineSet } from "lineset/react";

export function Hero() {
  return (
    <h1>
      <LineSet>{"Fresh bread [delivered daily] to [your door]"}</LineSet>
    </h1>
  );
}
```

`LineSet` has no hooks and no `"use client"` directive, so it renders in React Server Components as well as on the client.

| Prop        | Type                          | Default                       | Description                          |
| ----------- | ----------------------------- | ----------------------------- | ------------------------------------ |
| `children`  | `React.ReactNode`             | –                             | Text and elements to render (see below). Empty input renders nothing. |
| `text`      | `string \| null`              | –                             | Text to render instead of `children`. When it's given, even as `""`, `children` are ignored. |
| `as`        | `React.ElementType`           | `"span"`                      | Element that wraps each group.       |
| `className` | `string`                      | –                             | Class name on each group wrapper.    |
| `style`     | `CSSProperties \| null`       | `{ display: "inline-block" }` | Inline style on each group wrapper. Pass `null` to style groups only through `className`. |

Strings and numbers in the children are joined into one text, including inside arrays and fragments, so JSX expressions work inside brackets. Elements stay where they are, and a group can contain them: each element is one unit that is never split. Brackets inside an element are not read, so a group can't start in one element and end in another.

```tsx
<LineSet>Hello [{user.name}], you have [{count} new messages]</LineSet>
<LineSet>Fresh bread for [only <strong>$3</strong> a loaf]</LineSet>
```

#### `lineset()`

The same thing as a function that returns a React node, for places where a component is awkward, such as props that take a node or text built in a loop. It takes the same input as `children` and the same options as the props.

```tsx
import { lineset } from "lineset/react";

<Button label={lineset("Save [all changes]")} />;
lineset("Pay [only $9.99]", { className: "nowrap", style: null });
```

### Vue

```vue
<script setup>
import { LineSet } from "lineset/vue";
</script>

<template>
  <h1><LineSet class="nowrap">Fresh bread [delivered daily] to [your door]</LineSet></h1>
</template>
```

The text comes from the default slot, or from the `text` prop, which wins when given: plain text and `{{ }}` interpolations are joined into one text, and elements and components stay where they are, each as one unit a group can contain. Brackets inside an element are not read. `class` and `style` go on each group wrapper, not on a root element. `style` defaults to `display: inline-block`; `:style="null"` removes it. `as` takes a tag name or a component and defaults to `"span"`.

`lineset(text, options)` returns the same output as a VNode, for render functions, Vue JSX or anything that expects a VNode. Options are `as`, `class` and `style`, as for the component:

```ts
import { h } from "vue";
import { lineset } from "lineset/vue";

h("h1", [lineset("Fresh bread [delivered daily]", { class: "nowrap" })]);
```

### Solid

```tsx
import { LineSet } from "lineset/solid";

<h1>
  <LineSet class="nowrap">{"Fresh bread [delivered daily] to [your door]"}</LineSet>
</h1>;
```

Props: `children` or `text` (`text` wins when given), `as` (tag or component, default `"span"`), `class`, and `style` (object or string, default `{ display: "inline-block" }`, `null` removes it). Re-renders when any prop changes. Requires Solid 2.

Strings and numbers in the children are joined into one text, so `Hello [{name()}]` works. Elements stay where they are, and a group can contain them: each element is one unit that is never split, and brackets inside it are not read.

```tsx
<LineSet>Fresh bread for [only <strong>{price()}</strong> a loaf]</LineSet>
```

`lineset(text, options)` returns the same output as a `JSX.Element`, for props that take an element or text built in a loop. It reads its arguments once, so call it inside JSX (`{lineset(title())}`) or a memo to keep it reactive:

```tsx
import { lineset } from "lineset/solid";

<Button label={lineset("Save [all changes]", { class: "nowrap" })} />;
```

### Svelte

```svelte
<script>
  import { LineSet } from "lineset/svelte";
</script>

<h1><LineSet text="Fresh bread [delivered daily] to [your door]" /></h1>
```

Props: `text` (string), `as` (tag name, default `"span"`), `class`, and `style` (string, default `"display: inline-block"`, `null` removes it). Requires Svelte 5; the component ships as source and is compiled by your build.

`lineset(text, options)` returns the same output as an HTML string, with the text escaped, for `{@html}`. Options are `as`, `class` and `style`, as for the component:

```svelte
<script>
  import { lineset } from "lineset/svelte";
</script>

<h1>{@html lineset("Fresh bread [delivered daily]", { class: "nowrap" })}</h1>
```

### Astro

```astro
---
import { LineSet, lineset } from "lineset/astro"; // or: import LineSet from "lineset/astro"
---

<h1><LineSet>Fresh bread [delivered daily] to [your door]</LineSet></h1>
<h2><LineSet text={title} /></h2>
<p set:html={lineset("Fresh bread [delivered daily]", { class: "nowrap" })} />
```

The text comes from the children, or from the `text` prop, which wins when both are given. Other props are the same as Svelte: `as`, `class`, `style`. Renders static HTML with no client JavaScript.

Astro hands children to a component as rendered HTML, so the component reads brackets in that HTML's text only: elements and `{expressions}` stay where they are, and a group can contain them, as in `[only <strong>{price}</strong>]`. A group can also start in one formatting element and end in another, as in `[only <strong>$9] today</strong>`: the element is split at the bracket (see [Parsing rules](#parsing-rules)). Code, `<pre>` and hydrated islands are left alone.

`lineset(text, options)` returns the same output as an HTML string, with the text escaped, for `set:html`. It takes plain text only, like the `text` prop. Options are `as`, `class` and `style`.

### Plain HTML: `linesetHtml`

```ts
import { linesetHtml } from "lineset";

linesetHtml("Fish & [chips]", { class: "nowrap" });
// → 'Fish &amp; <span class="nowrap" style="display: inline-block">chips</span>'
```

Options are `as` (tag name), `class` and `style`, as for Svelte. Text and attributes are HTML-escaped, so the result is safe to insert with `innerHTML`.

This was called `renderToHtml` before 0.3. The old name still works but is deprecated and will be removed in a future release.

### Rich text JSON: `linesetRichText`

For rich text stored as JSON, such as ProseMirror, TipTap, Storyblok, Lexical, Payload, Strapi, Contentful or Sanity. These store a paragraph as a list of nodes, one for each change in formatting, plus nodes that aren't text, such as links or mentions:

```
"Mẹo chọn đồ giúp bạn "   none
"[ăn mặc "                bold
"đẹp]"                    bold + italic
" hơn"                    none
```

`linesetRichText` reads the text of all those nodes as one sentence, finds the groups, cuts the nodes at the brackets and puts each group's nodes in a group node. Every piece keeps its own formatting:

```
"Mẹo chọn đồ giúp bạn "   none
group
├── "ăn mặc "             bold
└── "đẹp"                 bold + italic
" hơn"                    none
```

It works on one paragraph at a time. For most formats there's nothing to configure:

```ts
import { linesetRichText } from "lineset";

linesetRichText(paragraph.content); // ProseMirror, TipTap, Storyblok, Lexical, Payload, Strapi
linesetRichText(paragraph.content, { textField: "value" }); // Contentful, DatoCMS
linesetRichText(block.children, { keyField: "_key" }); // Sanity
```

| Option | Default | What it's for |
| --- | --- | --- |
| `textField` | `"text"` | The field a text node keeps its text in. |
| `keyField` | none | A field to keep unique, such as Sanity's `_key`. Cut pieces get `abc`, `abc-1`, `abc-2`, and groups get `lineset-0`, `lineset-1`. |
| `isText(node)` | has a string in `textField` and isn't inline code | Which nodes are text. Other nodes, such as link nodes, mentions, images and inline code, are kept whole: a group can contain them, and brackets inside them are not read. Inline code is recognised by a `code` mark, `code: true` or Lexical's code format. |
| `isLink(node)` | none | For formats that store links as marks (Sanity, Storyblok, TipTap): which text nodes are part of a link. A group that would cut a link in two keeps its brackets as text instead. |
| `onWarning(message)` | none | Called when brackets are kept as text because of a link. |
| `createGroup(children, { key, depth })` | `{ type: "group", children }` | What a group becomes. Return an array instead to keep the list flat, for example the same nodes with a mark named after `key`. |
| `getText(node)` / `setText(node, text)` | read and write `textField` | For text that isn't in one field, such as Notion's `text.content`. |

Whitespace is kept as written, except at a group's edges. A backslash escapes a bracket as in plain text, even when the backslash ends one node and the bracket starts the next: the backslash is removed and the bracket stays as text. Nodes that don't change are returned as they are, not copied, and a paragraph without groups comes back unchanged.

#### Every paragraph in a document

Call it for each paragraph, heading or list item in your own loop, since every format nests them differently:

```ts
// ProseMirror and TipTap JSON, including lists and quotes
const hug = (node) =>
  node.content?.some((child) => child.type === "text")
    ? { ...node, content: linesetRichText(node.content) }
    : node.content
      ? { ...node, content: node.content.map(hug) }
      : node;

// Sanity: every block of a Portable Text field
const blocks = body.map((block) =>
  block._type === "block" ? { ...block, children: linesetRichText(block.children, { keyField: "_key" }) } : block,
);
```

#### Drawing the groups

Render a group as an inline-block element, the same way your renderer draws bold or italic:

```tsx
// Sanity, with @portabletext/react
const children = linesetRichText(block.children, {
  keyField: "_key",
  createGroup: (children) => ({ _type: "lineset", children }),
});
const components = {
  types: {
    lineset: ({ value }) => (
      <span style={{ display: "inline-block" }}>
        <PortableText value={{ _type: "block", _key: value._key, style: "normal", markDefs: block.markDefs, children: value.children }} />
      </span>
    ),
  },
};

// Contentful, with @contentful/rich-text-react-renderer: a group is an inline node
const content = linesetRichText(paragraph.content, {
  textField: "value",
  createGroup: (content) => ({ nodeType: "lineset", data: {}, content }),
});
// renderNode: { lineset: (node, children) => <span style={{ display: "inline-block" }}>{children}</span> }

// TipTap or ProseMirror: their schemas reject unknown nodes, so mark each group's text instead
const content = linesetRichText(paragraph.content, {
  createGroup: (children, { key }) =>
    children.map((node) => ({ ...node, marks: [...(node.marks ?? []), { type: "lineset", attrs: { id: key } }] })),
});
// and add a "lineset" mark to the schema that renders <span style="display: inline-block">
```

### Markdown: `lineset/rehype`

A [rehype](https://github.com/rehypejs/rehype) plugin, for markdown and anything else that goes through unified, such as Astro's markdown, MDX and many CMS pipelines. Writers put brackets in their markdown and groups come out in the HTML.

```ts
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import rehypeLineset from "lineset/rehype";

const html = String(
  await unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeLineset, { class: "nowrap" })
    .use(rehypeStringify)
    .process("Fresh bread [delivered daily] to [your door]"),
);
```

In Astro, add it to `markdown.rehypePlugins` in `astro.config.mjs`:

```js
import rehypeLineset from "lineset/rehype";

export default { markdown: { rehypePlugins: [rehypeLineset] } };
```

Astro 7's default markdown processor doesn't run rehype plugins, so also install `@astrojs/markdown-remark`.

Options are `as` (tag name), `class` and `style`, as for `linesetHtml`.

The plugin runs after markdown is parsed, so links (`[text](url)`), references with a definition, footnotes and task list boxes are already handled; only brackets left in the text become groups. A group can contain inline formatting such as `**bold**` or `*italic*`, and can start in one and end in another, as in `**a [b** c]`: the formatting is split at the bracket. A link can't be split, so a group that would cut one keeps its brackets as text and a warning is added to the file. Code spans, code blocks and `<pre>`, `<script>` and `<style>` are left alone, and text without groups is left exactly as it was.

Markdown removes a backslash before a bracket, so for a literal bracket write two backslashes: `\\[sic\\]` renders `[sic]`.

### Styling

Groups work without any stylesheet: each wrapper gets `display: inline-block` inline. To use a class instead (for example Tailwind's `inline-block` or `whitespace-nowrap`), pass a class and a `null` style.

An inline-block group moves to the next line as a whole. If a group is wider than its container, it still wraps inside its own box rather than overflowing. Use `white-space: nowrap` if you would rather it never break and overflow instead. Note that a parent's `text-decoration` (such as a link underline) does not carry into inline-block groups.

### Parsing rules

- `[...]` marks a group. Groups can nest: `[a [b c] d]`.
- A bracket without a partner is kept as literal text: `a ] b` and `a [ b` render unchanged.
- Runs of whitespace collapse to a single space, and whitespace at the start and end of the text and of each group is removed. In markdown (`lineset/rehype`), Astro children and rich text, where the text already sits in HTML or nodes, only a group's edges are trimmed and other whitespace is kept as written, so a space at the edge of `<em>` or `**…**` still separates it from the next word.
- Text touching a group, with no space between, joins the group, so a line can't break between them: `Hello [big world], ([today])!` renders `Hello <span>big world,</span> <span>(today)!</span>`. A browser can break a line on either side of a group, even before a comma, so punctuation left outside could end up on the next line. In Chinese, Japanese, Thai and other scripts written without spaces, only punctuation joins (`「[東京タワー]」に` keeps `「東京タワー」` together and leaves `に` out).
- Empty groups (`[]`) are dropped.
- In markdown (`lineset/rehype`) and Astro children, a group can start in one formatting element and end in another, as in `**a [b** c]`: `<strong>`, `<em>`, `<b>`, `<i>`, `<u>`, `<s>`, `<del>`, `<ins>`, `<mark>`, `<small>`, `<sub>`, `<sup>` and `<span>` are split at the bracket, so the group fits and the text keeps its formatting. A link, an element with an `id` or any other element can't be split: then the brackets stay as text, with a warning (a vfile message from rehype, the console in Astro development). In React, Vue and Solid children an element is one unit, so a group has to contain the whole element.
- To show a literal bracket, put a backslash before it: `\[sic\]` renders `[sic]` and never forms a group. A backslash before any other character is kept as is.

In JSX text, Vue and Svelte templates and Astro attributes a backslash is literal, so `<LineSet>Quote \[sic\]</LineSet>` and `text="Quote \[sic\]"` work as written. Inside a JavaScript string the backslash itself needs escaping: `{"Quote \\[sic\\]"}`.

### `parseBrackets`

The parser is exported from the package root, which imports no framework, so you can render the tree any way you like.

```ts
import { parseBrackets } from "lineset";

parseBrackets("Hello [big world] today");
// [
//   { type: "text", value: "Hello " },
//   { type: "group", children: [{ type: "text", value: "big world" }] },
//   { type: "text", value: " today" },
// ]
```

Types `Node`, `TextNode`, `GroupNode`, `LinesetHtmlOptions`, `LinesetRichTextOptions`, `LinesetRichTextGroupOption` and `LinesetRichTextGroup` are exported from `lineset`, and `RehypeLinesetOptions` from `lineset/rehype`; `LineSetProps` is exported from `lineset/react`, `lineset/solid` and `lineset/svelte`, and `LineSetOptions` from every framework entry point.

## Development

```bash
npm install
npm test
npm run typecheck
npm run build
```

The docs site lives in `docs/` (Astro Starlight) and uses the local source:

```bash
npm install --prefix docs
npm run dev --prefix docs
```

Layout tests run in headless Chromium and check that groups really stay on one line:

```bash
npx playwright install chromium
npm run test:browser
```

To time `linesetRichText` on large inputs, build first:

```bash
npm run build
npm run bench
```

## License

MIT
