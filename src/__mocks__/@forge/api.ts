/**
 * Mock for @forge/api — used by Jest in all unit and integration tests.
 * Replace specific functions per test with jest.mocked() or jest.spyOn().
 */

export const fetch = jest.fn();

export const storage = {
  get: jest.fn(),
  set: jest.fn(),
  delete: jest.fn(),
  query: jest.fn(),
};
