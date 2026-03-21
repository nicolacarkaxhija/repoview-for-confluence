import Resolver from '@forge/resolver';
import { getClient } from '../shared/providers/factory';
import { ProviderError } from '../shared/providers/types';
import { buildCacheKey, getCached, setCached } from '../shared/cache';
import { parseFrontmatter } from '../shared/frontmatterParser';
import type { MacroConfig, ResolverPayload, MarkdownData } from '../types';

const resolver = new Resolver();

resolver.define('fetchMarkdown', async ({ context }) => {
  const ctx = context as {
    accountId?: string;
    extension?: { config?: MacroConfig };
  };

  const config = ctx.extension?.config;

  if (!config?.source || !config?.owner || !config?.repo || !config?.filePath) {
    return { status: 'config_missing' } satisfies ResolverPayload<MarkdownData>;
  }

  const userId = ctx.accountId ?? 'anonymous';
  const { source, owner, repo, branch = 'main', filePath } = config;
  const cacheKey = buildCacheKey(userId, config);

  const cached = await getCached<MarkdownData>(cacheKey);
  if (cached) {
    return { status: 'ok', data: cached } satisfies ResolverPayload<MarkdownData>;
  }

  let raw: string;
  try {
    raw = await getClient(source).fetchFile(owner, repo, branch, filePath);
  } catch (err) {
    if (err instanceof ProviderError) {
      if (err.isAuthError)
        return {
          status: 'auth_required',
          provider: source,
        } satisfies ResolverPayload<MarkdownData>;
      if (err.isNotFound)
        return {
          status: 'not_found',
          message: `File not found: ${filePath}`,
        } satisfies ResolverPayload<MarkdownData>;
      return {
        status: 'fetch_error',
        message: err.message,
      } satisfies ResolverPayload<MarkdownData>;
    }
    return {
      status: 'fetch_error',
      message: err instanceof Error ? err.message : 'Unknown error',
    } satisfies ResolverPayload<MarkdownData>;
  }

  // Markdown tokenization (marked.lexer) runs in the frontend, not here.
  // This keeps the resolver bundle free of React context and the response payload small.
  const { data: frontmatter, body: content } = parseFrontmatter(raw);

  const data: MarkdownData = {
    frontmatter,
    content,
    filePath,
    branch,
    source,
    cachedAt: Date.now(),
  };

  setCached(cacheKey, data).catch(() => undefined);

  return { status: 'ok', data } satisfies ResolverPayload<MarkdownData>;
});

export const handler = resolver.getDefinitions();
