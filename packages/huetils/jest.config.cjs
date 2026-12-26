// packages/huetils/jest.config.js
module.exports = {
    displayName: 'huetils',
    preset: 'ts-jest',
    testEnvironment: 'jsdom',
    rootDir: '../../',
    testMatch: ['<rootDir>/packages/huetils/src/**/*.test.{ts,tsx}'],
    setupFilesAfterEnv: ['<rootDir>/packages/huetils/src/setupTests.ts'],
    moduleNameMapper: {
        '^@huetopia/(.*)$': '<rootDir>/packages/$1/src',
        '^(\\.{1,2}/.*)\\.js$': '$1',
    },
    transform: {
        '^.+\\.(ts|tsx)$': 'ts-jest',
    },
    moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
    coverageDirectory: '<rootDir>/coverage/packages/huetils',
};
