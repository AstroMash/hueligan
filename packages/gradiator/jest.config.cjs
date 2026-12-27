// packages/gradiator/jest.config.js
module.exports = {
    displayName: 'gradiator',
    preset: 'ts-jest',
    testEnvironment: 'jsdom',
    rootDir: '../../',
    testMatch: ['<rootDir>/packages/gradiator/src/**/*.test.{ts,tsx}'],
    setupFilesAfterEnv: ['<rootDir>/packages/gradiator/src/setupTests.ts'],
    moduleNameMapper: {
        '^@hueligan/(.*)$': '<rootDir>/packages/$1/src',
        '^(\\.{1,2}/.*)\\.js$': '$1',
    },
    transform: {
        '^.+\\.(ts|tsx)$': 'ts-jest',
    },
    moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
    coverageDirectory: '<rootDir>/coverage/packages/gradiator',
};
