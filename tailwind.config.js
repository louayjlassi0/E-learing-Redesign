import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', ...defaultTheme.fontFamily.sans],
                display: ['"Inter Tight"', 'Inter', ...defaultTheme.fontFamily.sans],
            },
            // Same token names as before (so no page has to change), new "learning in space" values:
            colors: {
                // graphite: deep midnight ink for text and dark sections, cool lavender-white for light surfaces
                graphite: {
                    50: '#F5F6FD', 100: '#ECEEF9', 200: '#DDE0F2', 300: '#BFC4E0', 400: '#8D93B8',
                    500: '#5F668F', 600: '#484E76', 700: '#343A5E', 800: '#1E2342', 900: '#0F1330', 950: '#080B22',
                },
                // mist: electric indigo, the main brand color (buttons, links, focus)
                mist: {
                    50: '#EEF0FF', 100: '#E0E3FF', 200: '#C4C9FF', 300: '#A0A7FF', 400: '#7D83FA',
                    500: '#5A55F2', 600: '#4A43D6', 700: '#3B35AD', 800: '#2F2B85', 900: '#25225F',
                },
                // coral: warm amber accent (highlights, badges, ratings, progress). Name kept so no file has to change.
                coral: {
                    50: '#FFF9E8', 100: '#FFF0C4', 200: '#FFE18C', 300: '#FFD25E', 400: '#FFC13D',
                    500: '#F5A524', 600: '#D9860F', 700: '#A8620A', 800: '#85500C', 900: '#6B410D',
                },
            },
        },
    },

    plugins: [forms],
};
