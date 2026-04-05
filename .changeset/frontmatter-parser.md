---
"repoview-for-confluence": minor
---

Add YAML frontmatter parser. Splits `---` delimited frontmatter from Markdown body, handles CRLF line endings, empty frontmatter blocks, and malformed YAML gracefully — returning an empty metadata object and the full raw body on any parse failure.
