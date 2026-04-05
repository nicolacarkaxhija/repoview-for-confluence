---
"repoview-for-confluence": minor
---

Add 5-minute TTL cache via `@forge/kvs`. Cache keys are scoped per user, provider, owner, repo, branch, and file path — preventing cross-user and cross-provider cache collisions under per-user OAuth.
