import { kvs } from '@forge/kvs';
import { buildCacheKey, getCached, setCached } from '../../shared/cache';
import type { MacroConfig } from '../../types';

const mockKvs = kvs as jest.Mocked<typeof kvs>;

const config: MacroConfig = {
  source: 'github',
  owner: 'my-org',
  repo: 'my-repo',
  branch: 'main',
  filePath: 'schemas/user.json',
};

beforeEach(() => {
  mockKvs.get.mockReset();
  mockKvs.set.mockReset();
  mockKvs.delete.mockReset();
});

describe('buildCacheKey', () => {
  it('includes source, userId, owner, repo, branch, filePath', () => {
    const key = buildCacheKey('user-123', config);
    expect(key).toContain('github');
    expect(key).toContain('user-123');
    expect(key).toContain('my-org');
    expect(key).toContain('my-repo');
    expect(key).toContain('main');
  });

  it('produces different keys for different users', () => {
    const k1 = buildCacheKey('user-a', config);
    const k2 = buildCacheKey('user-b', config);
    expect(k1).not.toBe(k2);
  });

  it('produces different keys for different providers', () => {
    const k1 = buildCacheKey('user', { ...config, source: 'github' });
    const k2 = buildCacheKey('user', { ...config, source: 'gitlab' });
    expect(k1).not.toBe(k2);
  });

  it('encodes slashes in filePath so they do not create extra segments', () => {
    const key = buildCacheKey('user', { ...config, filePath: 'path/with/slashes.json' });
    const segmentAfterBranch = key.split('/').at(-1);
    // The filePath segment should be encoded, not split into multiple path parts
    expect(segmentAfterBranch).toContain('%2F');
  });

  it('falls back to hash for keys over 490 chars', () => {
    const longPath = 'a'.repeat(500);
    const key = buildCacheKey('user', { ...config, filePath: longPath });
    expect(key.startsWith('h:')).toBe(true);
    expect(key.length).toBeLessThan(50);
  });
});

describe('getCached', () => {
  it('returns null when key is missing (KVS returns undefined)', async () => {
    // KVS returns undefined for missing keys; our cache converts this to null
    (mockKvs.get as jest.Mock).mockResolvedValue(undefined);
    expect(await getCached('missing-key')).toBeNull();
  });

  it('returns data when entry is within TTL', async () => {
    (mockKvs.get as jest.Mock).mockResolvedValue({ data: { foo: 'bar' }, fetchedAt: Date.now() });
    expect(await getCached('key')).toEqual({ foo: 'bar' });
  });

  it('returns null and deletes stale entry after TTL', async () => {
    const staleTime = Date.now() - 6 * 60 * 1000; // 6 minutes ago
    (mockKvs.get as jest.Mock).mockResolvedValue({ data: { foo: 'bar' }, fetchedAt: staleTime });
    mockKvs.delete.mockResolvedValue(undefined);
    expect(await getCached('stale-key')).toBeNull();
    expect(mockKvs.delete).toHaveBeenCalledWith('stale-key');
  });
});

describe('setCached', () => {
  it('stores data with a fetchedAt timestamp', async () => {
    mockKvs.set.mockResolvedValue(undefined);
    const before = Date.now();
    await setCached('my-key', { content: 'hello' });
    const after = Date.now();

    const [key, entry] = mockKvs.set.mock.calls[0] as unknown as [
      string,
      { data: unknown; fetchedAt: number },
    ];
    expect(key).toBe('my-key');
    expect(entry.data).toEqual({ content: 'hello' });
    expect(entry.fetchedAt).toBeGreaterThanOrEqual(before);
    expect(entry.fetchedAt).toBeLessThanOrEqual(after);
  });
});
