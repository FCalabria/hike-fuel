/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        hike: {
          dark: '#231B15',
          amber: {
            DEFAULT: '#F28B24',
            hover: '#D97314',
            light: '#FDF6E7',
          },
          sage: {
            DEFAULT: '#588157',
            light: '#EDF4EE',
          },
          terracotta: {
            DEFAULT: '#C84B31',
            hover: '#A63820',
            light: '#FCEEEB',
          },
          creek: {
            DEFAULT: '#357284',
            light: '#EBF3F5',
          },
          canvas: '#FAF7F2',
          surface: '#FFFFFF',
          pebble: '#EAE4DA',
          muted: '#6E6259',
          ochre: '#DF8B16',
        },
      },
      fontFamily: {
        display: ['"Clash Display"', 'sans-serif'],
        sans: ['Satoshi', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
