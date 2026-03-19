import { fetch } from '@forge/api';
import { ProviderClient, ProviderError } from './types';

/**
 * Forge's `fetch` automatically injects the GitHub OAuth bearer token for
 * requests to the `github-api` remote declared in manifest.yml.
 *
 * GitHub OAuth tokens do not expire — no refresh handling needed.
 *
 * Note: the `repo` scope grants full read/write access (no read-only scope
 * exists for private repos with OAuth Apps). A GitHub App migration for v2
 * would use `contents: read`.
 */
export class GitHubClient implements ProviderClient {
  readonly source = 'github' as const;

  async fetchFile(owner: string, repo: string, branch: string, filePath: string): Promise<string> {
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=${encodeURIComponent(branch)}`;

    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.github.raw' },
    });

    if (response.status === 401 || response.status === 403) {
      throw new ProviderError(
        `GitHub auth failed (${response.status})`,
        response.status,
        'github',
        true,
        false
      );
    }
    if (response.status === 404) {
      throw new ProviderError(`File not found on GitHub: ${filePath}`, 404, 'github', false, true);
    }
    if (!response.ok) {
      throw new ProviderError(
        `GitHub returned ${response.status}`,
        response.status,
        'github',
        false,
        false
      );
    }

    return response.text();
  }
}
