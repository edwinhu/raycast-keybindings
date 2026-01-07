/**
 * Jest configuration for E2E tests
 */

export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/e2e/tests'],
  testMatch: ['**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  testTimeout: 30000, // 30 seconds per test
  maxWorkers: 1, // Run tests serially (UI can't be parallelized)
  collectCoverageFrom: [
    'e2e/tests/**/*.ts',
    '!e2e/tests/**/*.test.ts',
  ],
};
