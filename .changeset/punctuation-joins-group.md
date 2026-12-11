---
"lineset": minor
---

Text that touches a group with no space between, such as the comma in `[big world],` or the quotes in `"[on sale]"`, now joins the group, so it can no longer end up alone at the start or end of a line. This changes the parsed tree and what a styled group wraps: `parseBrackets("[a b], c")` now returns the group `a b,` and the text ` c`. In Chinese, Japanese, Thai and other scripts written without spaces, only punctuation joins.
