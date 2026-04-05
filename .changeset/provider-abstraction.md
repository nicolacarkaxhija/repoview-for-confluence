---
"repoview-for-confluence": minor
---

Add provider abstraction layer with a `ProviderClient` interface and factory. GitHub, GitLab, and Bitbucket are interchangeable at runtime via a single `getClient(source)` call. GitLab file paths and project slugs are double URL-encoded as required by the API.
