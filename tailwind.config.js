/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F4F2EE',
        card: '#FFFFFF',
        border: {
          DEFAULT: '#E0DFDC',
          subtle: '#EAE8E4',
          dark: '#CDCCC8',
        },
        brand: {
          DEFAULT: '#0A66C2',
          hover: '#004182',
          light: '#EBF4FD',
          muted: '#F3F6F8',
          border: '#0A66C2',
        },
        text: {
          primary: '#191919',
          secondary: '#666666',
          muted: '#71717A',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      maxWidth: {
        'linkedin': '1128px',
      },
      boxShadow: {
        'card': '0 0 0 1px #E0DFDC',
        'popover': '0 4px 12px rgba(0, 0, 0, 0.08), 0 0 0 1px #E0DFDC',
      },
    },
  },
  plugins: [],
}
