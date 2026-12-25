/** @type {import('tailwindcss').Config} */
export default {
    // hueligan's own classes are in its source, so scan that too.
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}', '../hueligan/src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            colors: {
                primary: '#014957',
                secondary: '#bbbfc5',
                border: '#dfe1e6',
            },
        },
    },
};
