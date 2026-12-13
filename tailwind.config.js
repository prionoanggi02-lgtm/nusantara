/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Remap sky to Nusantara Deep Navy scale so all existing accent utilities match the logo
        sky: {
          50: '#F2F5FA',
          100: '#E3EAF5',
          200: '#C5D3EA',
          300: '#9BB4DA',
          400: '#6B8EC4',
          500: '#3D67A8',
          600: '#1D4180',
          700: '#102858',
          800: '#0C2047',
          900: '#081633',
          950: '#050E24',
        },
        gold: {
          50: '#FDF8EC',
          100: '#FAEDD0',
          200: '#F3D89E',
          300: '#EBC066',
          400: '#E2A836',
          500: '#D89520',
          600: '#B87A14',
          700: '#935E0D',
          800: '#764B0F',
          900: '#613E10',
        },
      },
    },
  },
  plugins: [],
};
