/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        conceptBg: "#F5F5FA",
        conceptPrimary: {
          DEFAULT: "#7479D8",
          hover: "#6267C5",
          light: "#EEF0FC",
          dark: "#4B4FA3",
        },
        conceptSecondary: {
          DEFAULT: "#8CCFD4",
          hover: "#75BFC5",
          light: "#EAF7F8",
          dark: "#5A9E A3",
        },
        conceptAccent: {
          DEFAULT: "#B5A4F3",
          hover: "#A28FEA",
          light: "#F4F1FD",
        },
        conceptText: {
          DEFAULT: "#25263A",
          muted: "#6B6E8C",
          subtle: "#9DA1B8",
        },
        conceptSuccess: {
          DEFAULT: "#36A879",
          light: "#EAF7F1",
          hover: "#2F946A",
        },
        conceptDanger: {
          DEFAULT: "#E66C70",
          light: "#FDF0F1",
          hover: "#D25458",
        },
        conceptCard: "#FFFFFF",
      },
      borderRadius: {
        'card': '20px',
        'card-lg': '24px',
        'card-sm': '16px',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(116, 121, 216, 0.08)',
        'soft-lg': '0 10px 30px -4px rgba(116, 121, 216, 0.12)',
        'soft-xl': '0 20px 40px -6px rgba(37, 38, 58, 0.09)',
        'glow-primary': '0 0 25px rgba(116, 121, 216, 0.35)',
        'glow-secondary': '0 0 25px rgba(140, 207, 212, 0.35)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
