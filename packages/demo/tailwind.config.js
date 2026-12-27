/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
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
