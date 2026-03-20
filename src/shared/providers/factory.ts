import type { ProviderSource, ProviderClient } from './types';
import { GitHubClient } from './github';
import { GitLabClient } from './gitlab';
import { BitbucketClient } from './bitbucket';

/**
 * Return the provider client for the given source.
 * TypeScript exhaustiveness check ensures this stays in sync with ProviderSource.
 */
export function getClient(source: ProviderSource): ProviderClient {
  switch (source) {
    case 'github':
      return new GitHubClient();
    case 'gitlab':
      return new GitLabClient();
    case 'bitbucket':
      return new BitbucketClient();
    default: {
      const _exhaustive: never = source;
      throw new Error(`Unknown provider: ${String(_exhaustive)}`);
    }
  }
}
