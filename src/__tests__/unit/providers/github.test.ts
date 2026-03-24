import { fetch } from '@forge/api';
import { GitHubClient } from '../../../shared/providers/github';
import { ProviderError } from '../../../shared/providers/types';

const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

const client = new GitHubClient();

function makeResponse(status: number, text = ''): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: jest.fn().mockResolvedValue(text),
  } as unknown as Response;
}

beforeEach(() => {
  mockFetch.mockReset();
});

describe('GitHubClient.fetchFile', () => {
  it('returns raw file content on 200', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, '{"hello":"world"}'));
    const result = await client.fetchFile('my-org', 'my-repo', 'main', 'schemas/user.json');
    expect(result).toBe('{"hello":"world"}');
  });

  it('sends the correct URL with branch as ref param', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, ''));
    await client.fetchFile('acme', 'api', 'feat/new-thing', 'path/to/file.json');
    const [url] = mockFetch.mock.calls[0] as [string, ...unknown[]];
    expect(url).toBe(
      'https://api.github.com/repos/acme/api/contents/path/to/file.json?ref=feat%2Fnew-thing'
    );
  });

  it('sends Accept: application/vnd.github.raw header', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, ''));
    await client.fetchFile('org', 'repo', 'main', 'file.json');
    const [, options] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect((options.headers as Record<string, string>)['Accept']).toBe(
      'application/vnd.github.raw'
    );
  });

  it('throws ProviderError with isAuthError on 401', async () => {
    mockFetch.mockResolvedValue(makeResponse(401));
    await expect(client.fetchFile('org', 'repo', 'main', 'f.json')).rejects.toThrow(ProviderError);
    await expect(client.fetchFile('org', 'repo', 'main', 'f.json')).rejects.toMatchObject({
      isAuthError: true,
      provider: 'github',
      httpStatus: 401,
    });
  });

  it('throws ProviderError with isAuthError on 403', async () => {
    mockFetch.mockResolvedValue(makeResponse(403));
    await expect(client.fetchFile('org', 'repo', 'main', 'f.json')).rejects.toMatchObject({
      isAuthError: true,
      httpStatus: 403,
    });
  });

  it('throws ProviderError with isNotFound on 404', async () => {
    mockFetch.mockResolvedValue(makeResponse(404));
    await expect(client.fetchFile('org', 'repo', 'main', 'f.json')).rejects.toMatchObject({
      isNotFound: true,
      provider: 'github',
      httpStatus: 404,
    });
  });

  it('throws generic ProviderError on 500', async () => {
    mockFetch.mockResolvedValue(makeResponse(500));
    await expect(client.fetchFile('org', 'repo', 'main', 'f.json')).rejects.toMatchObject({
      isAuthError: false,
      isNotFound: false,
      httpStatus: 500,
    });
  });
});
