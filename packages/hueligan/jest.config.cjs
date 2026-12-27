module.exports = {
    testEnvironment: 'jsdom',
    setupFilesAfterEnv: ['jest-canvas-mock'],
    transform: {
        '^.+\\.(js|jsx)$': 'babel-jest',
    },
    moduleNameMapper: {
        '\\.(css|scss)$': 'identity-obj-proxy',
    },
    testMatch: [
        '**/tests/**/*.test.js',
        '**/tests/**/*.test.jsx',
    ],
    collectCoverageFrom: [
        'src/**/*.{js,jsx}',
        '!src/**/*.test.{js,jsx}',
        '!src/**/index.js',
    ],
    coverageThreshold: {
        global: {
            branches: 75,
            functions: 75,
            lines: 75,
            statements: 75,
        },
    },
    moduleFileExtensions: ['js', 'jsx', 'json'],
    testPathIgnorePatterns: ['/node_modules/', '/dist/', '/.history/'],
    clearMocks: true,
    restoreMocks: true,
};
