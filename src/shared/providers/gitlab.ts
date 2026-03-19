import { fetch } from '@forge/api';
import { ProviderClient, ProviderError } from './types';

/**
 * Forge injects the GitLab OAuth bearer token for requests to `gitlab-api`
 * (https://gitlab.com). Access tokens expire every 2 hours; Forge handles
 * refresh automatically via the `refreshToken` action in manifest.yml.
 *
 * Two separate `encodeURIComponent` calls are required:
 *   - project path: `owner/repo` → `owner%2Frepo` (in the URL path segment)
 *   - file path: `src/file.json` → `src%2Ffile.json` (separate path segment)
 * Strip any pre-existing %-encoding from user input before saving to avoid
 * double-encoding.
 */
export class GitLabClient implements ProviderClient {
  readonly source = 'gitlab' as const;

  async fetchFile(owner: string, repo: string, branch: string, filePath: string): Promise<string> {
    const encodedProject = encodeURIComponent(`${owner}/${repo}`);
    const encodedPath = encodeURIComponent(filePath);
    const encodedBranch = encodeURIComponent(branch);

    const url = `https://gitlab.com/api/v4/projects/${encodedProject}/repository/files/${encodedPath}/raw?ref=${encodedBranch}`;

    const response = await fetch(url);

    if (response.status === 401 || response.status === 403) {
      throw new ProviderError(
        `GitLab auth failed (${response.status})`,
        response.status,
        'gitlab',
        true,
        false
      );
    }
    if (response.status === 404) {
      throw new ProviderError(`File not found on GitLab: ${filePath}`, 404, 'gitlab', false, true);
    }
    if (!response.ok) {
      throw new ProviderError(
        `GitLab returned ${response.status}`,
        response.status,
        'gitlab',
        false,
        false
      );
    }

    return response.text();
  }
}
