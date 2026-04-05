---
"repoview-for-confluence": minor
---

Add per-user OAuth2 authentication for GitHub, GitLab, and Bitbucket via Forge External Auth. Each viewer authenticates under the viewing user's own identity — no shared credentials. GitHub uses the `repo` scope; GitLab uses `read_repository`; Bitbucket uses `repository`.
