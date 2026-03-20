import { kvs } from '@forge/kvs';
import type { MacroConfig } from '../types';

const TTL_MS = 5 * 60 * 1000;

interface CacheEntry<T> {
  data: T;
  fetchedAt: number;
}

/**
 * Cache key includes userId to prevent cross-user content leakage under the
 * per-user OAuth model. Each segment is encoded to handle slashes in file paths.
 * Keys over 490 characters fall back to an FNV-1a hash.
 */
export function buildCacheKey(userId: string, config: MacroConfig): string {
  const parts = [config.source, userId, config.owner, config.repo, config.branch, config.filePath];
  const key = parts.map((s) => encodeURIComponent(s)).join('/');
  return key.length <= 490 ? key : `h:${simpleHash(key)}`;
}

export async function getCached<T>(key: string): Promise<T | null> {
  const entry = await kvs.get<CacheEntry<T>>(key);
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > TTL_MS) {
    kvs.delete(key).catch(() => undefined);
    return null;
  }
  return entry.data;
}

/**
 * Callers must catch — KVS write failures are non-fatal.
 * The file is still served; it just won't be cached this round.
 */
export async function setCached<T>(key: string, data: T): Promise<void> {
  const entry: CacheEntry<T> = { data, fetchedAt: Date.now() };
  await kvs.set(key, entry);
}

function simpleHash(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}
