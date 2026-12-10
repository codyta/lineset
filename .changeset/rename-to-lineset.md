---
"lineset": minor
---

**Breaking:** wordhug is now called lineset. Install `lineset` instead of `wordhug` and update imports: `WordHug` is now `LineSet`, `wordhugHtml` is `linesetHtml`, `wordhugRichText` is `linesetRichText`, `rehypeWordhug` is `rehypeLineset`, the `wordhug()` function in each framework entry point is `lineset()`, and the option and prop types follow the same pattern (`LineSetProps`, `LinesetHtmlOptions` and so on). Subpaths keep their names (`lineset/react`, `lineset/astro`, ...). Error messages now start with `lineset:`, and parsing and output are unchanged.
