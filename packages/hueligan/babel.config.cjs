module.exports = {
    presets: [
        [
            '@babel/preset-env',
            {
                targets: {
                    node: '24',
                    browsers: ['> 1%', 'last 2 versions', 'not dead'],
                },
                useBuiltIns: 'usage',
                corejs: 3,
                modules: false,
            },
        ],
    ],
    plugins: [
        '@babel/plugin-transform-class-properties',
        '@babel/plugin-transform-private-methods',
        '@babel/plugin-transform-optional-chaining',
        '@babel/plugin-transform-nullish-coalescing-operator',
    ],
    env: {
        test: {
            presets: [
                [
                    '@babel/preset-react',
                    {
                        runtime: 'automatic',
                    },
                ],
                [
                    '@babel/preset-env',
                    {
                        targets: {
                            node: 'current',
                        },
                    },
                ],
            ],
        },
    },
};
