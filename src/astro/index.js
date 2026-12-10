export { default, default as LineSet } from "./LineSet.astro";
// The Astro function returns an escaped HTML string, for `<p set:html={lineset(text)} />`.
export { linesetHtml as lineset } from "lineset";
