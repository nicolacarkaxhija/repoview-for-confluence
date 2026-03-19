import type { ProviderSource } from '../../types';

export type { ProviderSource };

/** Contract that every Git hosting provider client must satisfy. */
export interface ProviderClient {
  readonly source: ProviderSource;
  /**
   * Fetch the raw text content of a file from a repository.
   *
   * @throws {ProviderError} with `isAuthError: true` on 401/403
   * @throws {ProviderError} with `isNotFound: true` on 404
   * @throws {ProviderError} for any other non-2xx status
   */
  fetchFile(owner: string, repo: string, branch: string, filePath: string): Promise<string>;
}

/** Structured error thrown by all provider clients. */
export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly httpStatus: number,
    public readonly provider: ProviderSource,
    public readonly isAuthError: boolean,
    public readonly isNotFound: boolean
  ) {
    super(message);
    this.name = 'ProviderError';
  }
}
