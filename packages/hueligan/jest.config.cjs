// packages/hueligan/jest.config.js
module.exports = {
    displayName: 'hueligan',
    preset: 'ts-jest',
    testEnvironment: 'jsdom',
    rootDir: '../../',
    testMatch: ['<rootDir>/packages/hueligan/src/**/*.test.{ts,tsx}'],
    setupFilesAfterEnv: ['<rootDir>/packages/hueligan/src/setupTests.ts'],
    moduleNameMapper: {
        '^@huetopia/(.*)$': '<rootDir>/packages/$1/src',
        '^(\\.{1,2}/.*)\\.js$': '$1',
        '\\.css$': '<rootDir>/packages/hueligan/src/__tests__/utils/noStyles.js',
    },
    transform: {
        '^.+\\.(ts|tsx)$': [
            'ts-jest',
            {
                tsconfig: '<rootDir>/packages/hueligan/tsconfig.json',
            },
        ],
    },
    moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
    coverageDirectory: '<rootDir>/coverage/packages/hueligan',
};
