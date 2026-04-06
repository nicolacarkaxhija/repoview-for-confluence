import Resolver from '@forge/resolver';
import yaml from 'js-yaml';
import { getClient } from '../shared/providers/factory';
import { ProviderError } from '../shared/providers/types';
import { buildCacheKey, getCached, setCached } from '../shared/cache';
import type { MacroConfig, ResolverPayload, SchemaData } from '../types';

const resolver = new Resolver();

resolver.define('fetchSchema', async ({ context }) => {
  // @forge/resolver types `context` as `any`; we cast and validate manually
  const ctx = context as {
    accountId?: string;
    extension?: { config?: MacroConfig };
  };

  const config = ctx.extension?.config;

  if (!config?.source || !config?.owner || !config?.repo || !config?.filePath) {
    return { status: 'config_missing' } satisfies ResolverPayload<SchemaData>;
  }

  const userId = ctx.accountId ?? 'anonymous';
  const { source, owner, repo, branch = 'main', filePath } = config;
  const cacheKey = buildCacheKey(userId, config);

  const cached = await getCached<SchemaData>(cacheKey);
  if (cached) {
    return { status: 'ok', data: cached } satisfies ResolverPayload<SchemaData>;
  }

  let content: string;
  try {
    content = await getClient(source).fetchFile(owner, repo, branch, filePath);
  } catch (err) {
    if (err instanceof ProviderError) {
      if (err.isAuthError)
        return { status: 'auth_required', provider: source } satisfies ResolverPayload<SchemaData>;
      if (err.isNotFound)
        return {
          status: 'not_found',
          message: `File not found: ${filePath}`,
        } satisfies ResolverPayload<SchemaData>;
      return { status: 'fetch_error', message: err.message } satisfies ResolverPayload<SchemaData>;
    }
    return {
      status: 'fetch_error',
      message: err instanceof Error ? err.message : 'Unknown error',
    } satisfies ResolverPayload<SchemaData>;
  }

  const ext = filePath.split('.').pop()?.toLowerCase();
  const fileType: 'json' | 'yaml' = ext === 'json' ? 'json' : 'yaml';

  let isValid = true;
  let parseError: string | undefined;
  try {
    if (fileType === 'json') JSON.parse(content);
    else yaml.load(content);
  } catch (err) {
    isValid = false;
    parseError = err instanceof Error ? err.message : 'Parse error';
  }

  const data: SchemaData = {
    content,
    fileType,
    isValid,
    ...(parseError !== undefined && { parseError }),
    filePath,
    branch,
    source,
    cachedAt: Date.now(),
  };

  setCached(cacheKey, data).catch(() => undefined);

  return { status: 'ok', data } satisfies ResolverPayload<SchemaData>;
});

export const handler = resolver.getDefinitions();
