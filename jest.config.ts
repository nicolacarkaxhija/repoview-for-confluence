import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src/__tests__'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: './tsconfig.test.json' }],
  },
  moduleNameMapper: {
    // Forge packages are mocked in tests — see src/__mocks__/
    '^@forge/api$': '<rootDir>/src/__mocks__/@forge/api.ts',
    '^@forge/kvs$': '<rootDir>/src/__mocks__/@forge/kvs.ts',
    '^@forge/resolver$': '<rootDir>/src/__mocks__/@forge/resolver.ts',
    '^@forge/react$': '<rootDir>/src/__mocks__/@forge/react.tsx',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/__tests__/**',
    '!src/__mocks__/**',
    '!src/types/**',
  ],
  coverageThreshold: {
    global: {
      lines: 80,
      functions: 80,
    },
  },
  coverageReporters: ['text', 'lcov'],
};

export default config;
