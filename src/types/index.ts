/** All shared TypeScript interfaces used across resolvers and frontend. */

export type ProviderSource = 'github' | 'gitlab' | 'bitbucket';

/** Configuration saved as Confluence macro params. */
export interface MacroConfig {
  /** The Git hosting provider. */
  source: ProviderSource;
  /**
   * GitHub/GitLab: owner or namespace slug (e.g. "my-org").
   * Bitbucket: workspace slug.
   */
  owner: string;
  /** Repository name / slug. */
  repo: string;
  /** Branch, tag, or commit ref. */
  branch: string;
  /** File path relative to the repository root (e.g. "schemas/user.json"). */
  filePath: string;
}

/** Discriminated union returned by every resolver function. */
export type ResolverPayload<T> =
  | { status: 'ok'; data: T }
  | { status: 'auth_required'; provider: ProviderSource }
  | { status: 'not_found'; message: string }
  | { status: 'fetch_error'; message: string }
  | { status: 'config_missing' };

/** Data returned by the schema resolver on success. */
export interface SchemaData {
  content: string;
  fileType: 'json' | 'yaml';
  isValid: boolean;
  parseError?: string;
  filePath: string;
  branch: string;
  source: ProviderSource;
  cachedAt?: number;
}

/**
 * Data returned by the markdown resolver on success.
 * `content` is the raw Markdown body with frontmatter stripped.
 * Tokenization happens in the frontend, not here.
 */
export interface MarkdownData {
  frontmatter: Record<string, unknown>;
  content: string;
  filePath: string;
  branch: string;
  source: ProviderSource;
  cachedAt?: number;
}
