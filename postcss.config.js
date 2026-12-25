export default {
    plugins: {
        'postcss-modules': {
            generateScopedName: process.env.NODE_ENV === 'production'
                ? '[hash:base64:8]'
                : '[name]_[local]_[hash:base64:5]'
        },
        'autoprefixer': {},
        'cssnano': process.env.NODE_ENV === 'production' ? {} : false
    }
}
