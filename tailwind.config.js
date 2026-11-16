/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FBF7EF',
          100: '#F6EFE2',
          200: '#EDE3D0',
        },
        terracotta: {
          400: '#C26A4A',
          500: '#B0593A',
          600: '#9A4B30',
        },
        forest: {
          700: '#2A3A30',
          800: '#1F2A24',
          900: '#15201B',
        },
        ink: {
          700: '#3D3D3D',
          800: '#2B2B2B',
          900: '#1A1A1A',
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
