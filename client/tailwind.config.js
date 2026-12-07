export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        crimson: {
          50: '#FEF2F3',
          100: '#FDE6E8',
          200: '#FBD0D5',
          500: '#E11D48',
          600: '#C81E2E',
          700: '#A81624',
          800: '#88131E',
          900: '#73141E',
        },
      },
    },
  },
  plugins: [],
};
