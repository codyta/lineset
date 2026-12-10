/**
 * The core: the parser and the HTML string renderer. Imports no framework.
 *
 * @module lineset
 */
export { parseBrackets } from "./parse";
export type { Node, TextNode, GroupNode } from "./parse";
export { linesetHtml, renderToHtml } from "./html";
export type { LinesetHtmlOptions, RenderToHtmlOptions } from "./html";
export { linesetRichText } from "./rich-text";
export type { LinesetRichTextGroup, LinesetRichTextGroupOption, LinesetRichTextOptions } from "./rich-text";
