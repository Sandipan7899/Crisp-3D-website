/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Anton"', 'Impact', '"Arial Narrow"', 'sans-serif'],
        sans: ['"DM Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      colors: {
        salted: '#f2b705',
        masala: '#d8431f',
        onion: '#5c9c3a',
        obsidian: '#13110f',
      },
    },
  },
  plugins: [],
};
