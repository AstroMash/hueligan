module.exports = {
    testEnvironment: 'jsdom',
    setupFilesAfterEnv: ['jest-canvas-mock'],
    transform: { '^.+\\.jsx?$': 'babel-jest', '^.+\\.ts$': 'ts-jest' },
    moduleNameMapper: {
        '^hueligan/element$': '<rootDir>/../hueligan/src/element.js',
        '^hueligan$': '<rootDir>/../hueligan/src/index.js',
        '^@hueligan/huetils$': '<rootDir>/../huetils/src/index.ts',
        '^(\\.{1,2}/.*(?:color|convert|conversion|analysis))\\.js$': '$1',
    },
    testMatch: ['**/tests/**/*.test.{js,jsx}'],
};
