const { on } = require('events');
const path = require('path');

module.exports = {
    entry: './src/index.js',
    output: {
        filename: 'slicker.js',
        path: path.resolve(__dirname, 'dist'),
        library: {
            name: 'Slicker',
            type: 'umd',
            export: 'default',
        },
        globalObject: 'this',
    },
    module: {
        rules: [
            {
                test: /\.js$/,
                exclude: /node_modules/,
                use: {
                    loader: 'babel-loader',
                    options: {
                        presets: ['@babel/preset-env'],
                    },
                },
            },
            {
                test: /\.css$/,
                use: ['style-loader', 'css-loader'],
            },
        ],
    },
    resolve: {
        alias: {
            colorchad: path.resolve(__dirname, 'src/vendor/colorchad.js'),
            onecolor: path.resolve(
                __dirname,
                'src/vendor/onecolor/one-color-all.js'
            ),
            '@': path.resolve(__dirname, 'src'),
        },
    },
};
