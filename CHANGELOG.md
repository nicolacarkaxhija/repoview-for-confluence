# repoview-for-confluence

## 0.2.0

### Minor Changes

- c6fe694: Add YAML frontmatter parser. Splits `---` delimited frontmatter from Markdown body, handles CRLF line endings, empty frontmatter blocks, and malformed YAML gracefully — returning an empty metadata object and the full raw body on any parse failure.
- c6fe694: Add Markdown Viewer macro for Confluence. Fetches Markdown files from private Git repositories, strips YAML frontmatter into a collapsible metadata panel, and renders the body using Forge UI Kit components. Supports headings, paragraphs, code blocks, blockquotes, lists, tables, and inline formatting.
- c6fe694: Add per-user OAuth2 authentication for GitHub, GitLab, and Bitbucket via Forge External Auth. Each viewer authenticates under the viewing user's own identity — no shared credentials. GitHub uses the `repo` scope; GitLab uses `read_repository`; Bitbucket uses `repository`.
- c6fe694: Add provider abstraction layer with a `ProviderClient` interface and factory. GitHub, GitLab, and Bitbucket are interchangeable at runtime via a single `getClient(source)` call. GitLab file paths and project slugs are double URL-encoded as required by the API.
- c6fe694: Add Schema Viewer macro for Confluence. Fetches JSON and YAML files from private Git repositories and renders them with syntax highlighting. Displays an inline warning when the file is not valid JSON or YAML while still showing the raw content.
- c6fe694: Add 5-minute TTL cache via `@forge/kvs`. Cache keys are scoped per user, provider, owner, repo, branch, and file path — preventing cross-user and cross-provider cache collisions under per-user OAuth.
