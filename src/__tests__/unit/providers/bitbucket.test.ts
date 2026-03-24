import { fetch } from '@forge/api';
import { BitbucketClient } from '../../../shared/providers/bitbucket';

const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

const client = new BitbucketClient();

function makeResponse(status: number, text = ''): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: jest.fn().mockResolvedValue(text),
  } as unknown as Response;
}

beforeEach(() => mockFetch.mockReset());

describe('BitbucketClient.fetchFile', () => {
  it('returns raw file content on 200', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, 'schema content'));
    const result = await client.fetchFile('my-workspace', 'my-repo', 'main', 'schemas/api.json');
    expect(result).toBe('schema content');
  });

  it('keeps forward slashes literal in file path (no double-encoding)', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, ''));
    await client.fetchFile('ws', 'repo', 'main', 'src/deep/file.yaml');
    const [url] = mockFetch.mock.calls[0] as [string, ...unknown[]];
    // Slashes in filePath must remain as `/`, not `%2F`
    expect(url).toContain('/src/deep/file.yaml');
    expect(url).not.toContain('src%2F');
  });

  it('encodes branch name with slashes', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, ''));
    await client.fetchFile('ws', 'repo', 'feature/my-branch', 'f.json');
    const [url] = mockFetch.mock.calls[0] as [string, ...unknown[]];
    expect(url).toContain('feature%2Fmy-branch');
  });

  it('produces the correct full URL', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, ''));
    await client.fetchFile('acme', 'api', 'main', 'schemas/user.json');
    const [url] = mockFetch.mock.calls[0] as [string, ...unknown[]];
    expect(url).toBe(
      'https://api.bitbucket.org/2.0/repositories/acme/api/src/main/schemas/user.json'
    );
  });

  it('throws ProviderError with isAuthError on 401', async () => {
    mockFetch.mockResolvedValue(makeResponse(401));
    await expect(client.fetchFile('w', 'r', 'main', 'f')).rejects.toMatchObject({
      isAuthError: true,
      provider: 'bitbucket',
    });
  });

  it('throws ProviderError with isNotFound on 404', async () => {
    mockFetch.mockResolvedValue(makeResponse(404));
    await expect(client.fetchFile('w', 'r', 'main', 'f')).rejects.toMatchObject({
      isNotFound: true,
      provider: 'bitbucket',
    });
  });
});
