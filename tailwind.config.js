/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        teal: {
          primary: '#0F4C5C',
          dark: '#0A3642',
          light: '#E6F0F2',
        },
        sand: {
          bg: '#F4EFE6',
          border: '#E2D9C8',
          muted: '#EBE3D5',
        },
        highlight: {
          amber: '#E09F3E',
          amberBg: '#FEF3C7',
          amberText: '#78350F',
        },
        risk: {
          red: '#B3261E',
          redBg: '#FDECEC',
          redBorder: '#F5B8B4',
        },
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          '"Liberation Mono"',
          '"Courier New"',
          'monospace',
        ],
      },
      borderRadius: {
        card: '12px',
      },
    },
  },
  plugins: [],
};
