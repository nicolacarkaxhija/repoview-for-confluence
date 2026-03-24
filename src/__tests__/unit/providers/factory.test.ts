import { getClient } from '../../../shared/providers/factory';
import { GitHubClient } from '../../../shared/providers/github';
import { GitLabClient } from '../../../shared/providers/gitlab';
import { BitbucketClient } from '../../../shared/providers/bitbucket';

describe('getClient', () => {
  it('returns GitHubClient for "github"', () => {
    expect(getClient('github')).toBeInstanceOf(GitHubClient);
  });

  it('returns GitLabClient for "gitlab"', () => {
    expect(getClient('gitlab')).toBeInstanceOf(GitLabClient);
  });

  it('returns BitbucketClient for "bitbucket"', () => {
    expect(getClient('bitbucket')).toBeInstanceOf(BitbucketClient);
  });

  it('returns a client with the correct source property', () => {
    expect(getClient('github').source).toBe('github');
    expect(getClient('gitlab').source).toBe('gitlab');
    expect(getClient('bitbucket').source).toBe('bitbucket');
  });

  it('throws on unknown source', () => {
    // @ts-expect-error — intentional runtime check
    expect(() => getClient('unknown')).toThrow('Unknown provider: unknown');
  });
});
