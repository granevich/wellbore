/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Halliburton VIDA Brand Colors
        halliburton: {
          red: '#ED171F',
          'red-dark': '#C01219',
          'red-light': '#F04850',
        },
        vida: {
          // Primary colors
          primary: '#ED171F',
          'primary-dark': '#C01219',
          'primary-light': '#F04850',
          // Neutral colors for professional look
          gray: {
            50: '#F8F9FA',
            100: '#F1F3F5',
            200: '#E9ECEF',
            300: '#DEE2E6',
            400: '#CED4DA',
            500: '#ADB5BD',
            600: '#6C757D',
            700: '#495057',
            800: '#343A40',
            900: '#212529',
          },
          // Data visualization colors
          chart: {
            blue: '#0066CC',
            green: '#00A651',
            orange: '#FF6B35',
            purple: '#7B2CBF',
            teal: '#008B8B',
            yellow: '#FFB81C',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
