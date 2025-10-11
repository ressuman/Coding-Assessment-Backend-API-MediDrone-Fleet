// jest.config.js

/** @type {import('jest').Config} */
export default {
  // Use ts-jest preset for ESM-compatible TypeScript support
  preset: "ts-jest/presets/default-esm",

  // Simulate a Node.js runtime (for backend tests)
  testEnvironment: "node",

  // Treat TypeScript files as ES modules
  extensionsToTreatAsEsm: [".ts"],

  // Fix path resolution for ESM imports (e.g., remove .js extensions)
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },

  // Use ts-jest with ESM mode
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        useESM: true,
      },
    ],
  },

  // Look for test files inside __tests__ or files ending in .test/.spec.ts
  testMatch: ["**/__tests__/**/*.test.ts", "**/?(*.)+(spec|test).ts"],

  // Collect coverage but ignore entry points and declaration files
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/**/*.d.ts",
    "!src/index.ts",
    "!src/server.ts",
  ],
  coverageDirectory: "coverage",

  // Enable verbose logging of test results
  verbose: true,

  // 🔹 Add stability and reliability for async + DB tests
  forceExit: true, // Exit even if open handles remain (e.g., Prisma)
  clearMocks: true, // Clear mocks after each test
  resetMocks: true, // Reset mocks before each test
  restoreMocks: true, // Restore original implementations

  // 🔹 Run setup file (for DB connect/disconnect or global config)
  setupFilesAfterEnv: ["<rootDir>/src/tests/setup.ts"],
};
