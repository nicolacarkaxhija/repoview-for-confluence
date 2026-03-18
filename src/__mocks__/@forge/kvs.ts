/**
 * Mock for @forge/kvs — used by Jest in all unit and integration tests.
 */

export const kvs = {
  get: jest.fn(),
  set: jest.fn(),
  delete: jest.fn(),
};
