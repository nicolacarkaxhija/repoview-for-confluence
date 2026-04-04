# RepoView for Confluence

Confluence macros that render files from private GitHub, GitLab, and Bitbucket repositories inline — no copy-pasting, no stale docs.

## What it does

| Macro               | Input                      | Output                                                   |
| ------------------- | -------------------------- | -------------------------------------------------------- |
| **Schema Viewer**   | `.json` / `.yaml` / `.yml` | Syntax-highlighted code block with parse validation      |
| **Markdown Viewer** | `.md`                      | YAML frontmatter metadata panel + rendered Markdown body |

Files are fetched live on every page load (with a 5-minute cache). Each Confluence user authenticates their own Git account — no shared service tokens.

## Requirements

- [Atlassian Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/) ≥ 11
- Node.js ≥ 18
- A Confluence Cloud site
- OAuth apps registered on each Git provider you plan to use

## Setup

### 1 — Register OAuth apps

#### GitHub

Go to **Settings → Developer settings → OAuth Apps → New OAuth App**.  
Set the callback URL to the value shown by `forge` after app registration.  
Scope required: `repo`.

> ⚠️ GitHub OAuth Apps require the `repo` scope, which includes write access. A GitHub App with `contents: read` is planned for v2.

#### GitLab

Go to **User settings → Applications → Add new application**.  
Set the redirect URI. Scope required: `read_repository`.

#### Bitbucket

Go to **Workspace settings → OAuth consumers → Add consumer**.  
Check **Read** under **Repositories**. Scope granted: `repository`.

### 2 — Register and deploy the Forge app

```sh
forge login
forge register          # generates your app ID — updates manifest.yml
npm install

# Set provider credentials (repeat for gitlab and bitbucket)
forge variables set --environment development GITHUB_CLIENT_ID <id>
forge variables set --environment development --encrypt GITHUB_CLIENT_SECRET <secret>

forge deploy --environment development
forge install --environment development
```

### 3 — Insert a macro

In any Confluence page, type `/RepoView` to find the macros. The config panel opens automatically on insertion.


## Supported Markdown

Headings, paragraphs, bold, italic, inline code, fenced code blocks, ordered and unordered lists, tables, blockquotes, and links. Images render as a text description (cross-origin fetch is not supported in Forge).

## Known limitations

- Self-hosted GitLab / Bitbucket instances are not supported (Forge remotes are static)
- GitHub `repo` scope grants full repository write access (read-only scope not available for OAuth Apps)
- Files larger than ~80 KB are served without caching

## License

MIT
