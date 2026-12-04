/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#FAF7F2',
        canvas: '#FAF7F2',
        card: '#FFFFFF',
        ink: {
          DEFAULT: '#14172B',
          muted: '#5B5F73',
        },
        border: {
          DEFAULT: '#E7E2D8',
          subtle: '#EFECE5',
          dark: '#D4CEC1',
        },
        brand: {
          DEFAULT: '#3A3FD1',
          hover: '#2B2FA8',
          light: '#ECEDFB',
          muted: '#F3F2FC',
          border: '#3A3FD1',
        },
        amber: {
          warm: '#F2A93B',
          soft: '#FEF5E6',
        },
        status: {
          good: '#1F8A5B',
          goodBg: '#EBF7F1',
          error: '#C23B3B',
          errorBg: '#FDF0F0',
        },
        pillar: {
          intelligence: '#3A3FD1',
          intelligenceBg: '#ECEDFB',
          professionalism: '#0F766E',
          professionalismBg: '#E8F6F4',
          communication: '#D97706',
          communicationBg: '#FEF5E6',
          confidence: '#BE123C',
          confidenceBg: '#FCECEF',
          behavior: '#1F8A5B',
          behaviorBg: '#EBF7F1',
        },
        text: {
          primary: '#14172B',
          secondary: '#5B5F73',
          muted: '#5B5F73',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      maxWidth: {
        caliber: '1200px',
      },
      borderRadius: {
        card: '20px',
        control: '12px',
      },
      boxShadow: {
        soft: '0 8px 30px rgba(20, 23, 43, 0.06)',
        card: '0 8px 30px rgba(20, 23, 43, 0.06)',
        popover: '0 12px 32px rgba(20, 23, 43, 0.10)',
      },
    },
  },
  plugins: [],
}
