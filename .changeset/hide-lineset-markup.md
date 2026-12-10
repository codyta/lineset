---
"lineset": minor
---

**Breaking:** `linesetMarkup` is no longer exported from `lineset`. Its input isn't escaped, and next to `linesetHtml` it was easy to pick the wrong one. The Astro `LineSet` still reads its children the same way. For plain text, use `linesetHtml`; for markdown, use `lineset/rehype`.
