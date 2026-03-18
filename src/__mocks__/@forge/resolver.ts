/**
 * Mock for @forge/resolver — used by Jest in all unit and integration tests.
 * Re-implements the Resolver API in-process so resolver handlers can be
 * called directly without a Forge runtime.
 */

type Handler = (args: { payload: unknown; context: unknown }) => Promise<unknown>;

class MockResolver {
  private readonly handlers = new Map<string, Handler>();

  define(name: string, handler: Handler): this {
    this.handlers.set(name, handler);
    return this;
  }

  getDefinitions() {
    return this.handlers;
  }
}

export default MockResolver;
