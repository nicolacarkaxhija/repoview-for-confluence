import { fetch } from '@forge/api';
import { GitLabClient } from '../../../shared/providers/gitlab';

const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

const client = new GitLabClient();

function makeResponse(status: number, text = ''): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: jest.fn().mockResolvedValue(text),
  } as unknown as Response;
}

beforeEach(() => mockFetch.mockReset());

describe('GitLabClient.fetchFile', () => {
  it('returns raw file content on 200', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, 'content'));
    const result = await client.fetchFile('my-group', 'my-project', 'main', 'README.md');
    expect(result).toBe('content');
  });

  it('double-encodes owner/repo as project path', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, ''));
    await client.fetchFile('my-group', 'my-project', 'main', 'src/file.json');
    const [url] = mockFetch.mock.calls[0] as [string, ...unknown[]];
    // my-group/my-project → encodeURIComponent → my-group%2Fmy-project
    expect(url).toContain('/projects/my-group%2Fmy-project/');
  });

  it('encodes slashes in file path', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, ''));
    await client.fetchFile('grp', 'prj', 'main', 'src/deep/file.yaml');
    const [url] = mockFetch.mock.calls[0] as [string, ...unknown[]];
    // src/deep/file.yaml → src%2Fdeep%2Ffile.yaml
    expect(url).toContain('/files/src%2Fdeep%2Ffile.yaml/raw');
  });

  it('encodes branch in ref param', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, ''));
    await client.fetchFile('grp', 'prj', 'feature/my-branch', 'f.md');
    const [url] = mockFetch.mock.calls[0] as [string, ...unknown[]];
    expect(url).toContain('?ref=feature%2Fmy-branch');
  });

  it('produces the correct full URL', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, ''));
    await client.fetchFile('acme', 'api', 'main', 'schemas/user.json');
    const [url] = mockFetch.mock.calls[0] as [string, ...unknown[]];
    expect(url).toBe(
      'https://gitlab.com/api/v4/projects/acme%2Fapi/repository/files/schemas%2Fuser.json/raw?ref=main'
    );
  });

  it('throws ProviderError with isAuthError on 401', async () => {
    mockFetch.mockResolvedValue(makeResponse(401));
    await expect(client.fetchFile('g', 'p', 'main', 'f')).rejects.toMatchObject({
      isAuthError: true,
      provider: 'gitlab',
    });
  });

  it('throws ProviderError with isNotFound on 404', async () => {
    mockFetch.mockResolvedValue(makeResponse(404));
    await expect(client.fetchFile('g', 'p', 'main', 'f')).rejects.toMatchObject({
      isNotFound: true,
      provider: 'gitlab',
    });
  });
});
