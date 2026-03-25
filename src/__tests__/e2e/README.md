# End-to-End Test Checklist

E2E tests require a live `forge tunnel` session + a real Confluence test space + test repositories on each provider.

## Setup

1. `forge login` (if not already authenticated)
2. `forge tunnel` — keep running in a separate terminal
3. Open your Confluence test space and insert each macro

---

## Schema Viewer (`repoview-schema-macro`)

### Configuration

- [ ] Config panel opens automatically on macro insertion
- [ ] Source dropdown shows GitHub / GitLab / Bitbucket
- [ ] Owner / Workspace label changes based on selected source
- [ ] Form saves and persists on reload

### Auth flow — GitHub

- [ ] Unauthenticated user sees "Connect GitHub" warning banner
- [ ] Clicking the button opens the GitHub OAuth consent screen
- [ ] After granting access, macro renders file content
- [ ] Re-opening the page still shows content (token persisted)

### Auth flow — GitLab

- [ ] Same flow with GitLab OAuth
- [ ] Token refreshes automatically after 2 hours (no user action needed)

### Auth flow — Bitbucket

- [ ] Same flow with Bitbucket OAuth

### File rendering

- [ ] Valid `.json` file → syntax-highlighted code block
- [ ] Valid `.yaml` file → syntax-highlighted code block
- [ ] Malformed JSON → warning banner **above** code block; code still rendered
- [ ] Non-existent path → "File not found" error message
- [ ] File with branch containing `/` (e.g. `feature/my-branch`) loads correctly

### Caching

- [ ] Page loads within ~1s on cache hit (no new Bitbucket/GitHub/GitLab request)
- [ ] After 5+ minutes, content is re-fetched from provider

---

## Markdown Viewer (`repoview-markdown-macro`)

### Rendering

- [ ] `.md` file with YAML frontmatter → metadata panel visible
- [ ] `.md` file without frontmatter → no metadata panel (not an empty box)
- [ ] All heading levels render at correct sizes
- [ ] Fenced code blocks render with syntax highlighting
- [ ] Ordered and unordered lists render correctly
- [ ] Tables render (visible columns, correct alignment)
- [ ] Links are clickable and open in a new tab
- [ ] Blockquotes render as blue info panels
- [ ] Images degrade to "Image: {alt}" info panel (no broken image icon)
- [ ] Inline code renders in monospace

---

## Dark mode

- [ ] Switch Confluence to dark theme
- [ ] Both macros render without hardcoded colours clashing with dark background
- [ ] Code blocks are readable in dark mode
- [ ] Metadata info panels are readable in dark mode

---

## Multi-provider isolation

- [ ] Two macros on the same page pointing to different providers both render correctly
- [ ] User A's cache does not appear for User B (verify by testing with two Confluence accounts)
