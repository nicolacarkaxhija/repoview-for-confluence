import { fetch } from '@forge/api';
import { ProviderClient, ProviderError } from './types';

/**
 * Forge injects the Bitbucket OAuth bearer token for requests to `bitbucket-api`
 * (https://api.bitbucket.org). Access tokens expire every 2 hours; Forge handles
 * refresh via the `refreshToken` action in manifest.yml (refresh tokens are valid
 * for ~90 days).
 *
 * `owner` maps to the Bitbucket workspace slug.
 * Forward slashes in `filePath` are kept literal — unlike GitLab, Bitbucket
 * accepts them directly in this URL segment.
 */
export class BitbucketClient implements ProviderClient {
  readonly source = 'bitbucket' as const;

  async fetchFile(owner: string, repo: string, branch: string, filePath: string): Promise<string> {
    const url = `https://api.bitbucket.org/2.0/repositories/${owner}/${repo}/src/${encodeURIComponent(branch)}/${filePath}`;

    const response = await fetch(url);

    if (response.status === 401 || response.status === 403) {
      throw new ProviderError(
        `Bitbucket auth failed (${response.status})`,
        response.status,
        'bitbucket',
        true,
        false
      );
    }
    if (response.status === 404) {
      throw new ProviderError(
        `File not found on Bitbucket: ${filePath}`,
        404,
        'bitbucket',
        false,
        true
      );
    }
    if (!response.ok) {
      throw new ProviderError(
        `Bitbucket returned ${response.status}`,
        response.status,
        'bitbucket',
        false,
        false
      );
    }

    return response.text();
  }
}
