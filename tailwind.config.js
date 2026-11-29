/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        conceptBg: "#F4F5FA",
        // New Vibrant Engineering Palette
        electricBlue: {
          DEFAULT: "#3978E8",
          hover: "#2862CD",
          light: "#EBF2FD",
        },
        vibrantViolet: {
          DEFAULT: "#8062D9",
          hover: "#6B4EC4",
          light: "#F2EFFB",
        },
        aquaCyan: {
          DEFAULT: "#22C6D6",
          hover: "#17ADC0",
          light: "#E4F9FB",
        },
        coralOrange: {
          DEFAULT: "#FF936B",
          hover: "#EB784D",
          light: "#FFF2EC",
        },
        mintGreen: {
          DEFAULT: "#54CDA0",
          hover: "#3EB88A",
          light: "#EBF9F3",
        },
        softLavender: {
          DEFAULT: "#E9E4FF",
          dark: "#C5B8FF",
        },
        deepNavy: {
          DEFAULT: "#17213B",
          surface: "#1F2B4B",
          card: "#243257",
        },
        conceptPrimary: {
          DEFAULT: "#3978E8",
          hover: "#2862CD",
          light: "#EBF2FD",
          dark: "#1B3E7A",
        },
        conceptSecondary: {
          DEFAULT: "#22C6D6",
          hover: "#17ADC0",
          light: "#E4F9FB",
          dark: "#0F7682",
        },
        conceptAccent: {
          DEFAULT: "#8062D9",
          hover: "#6B4EC4",
          light: "#F2EFFB",
        },
        conceptText: {
          DEFAULT: "#17213B",
          muted: "#5A6684",
          subtle: "#8894B0",
        },
        conceptSuccess: {
          DEFAULT: "#54CDA0",
          light: "#EBF9F3",
          hover: "#3EB88A",
        },
        conceptDanger: {
          DEFAULT: "#FF936B",
          light: "#FFF2EC",
          hover: "#EB784D",
        },
        conceptCard: "#FFFFFF",
      },
      borderRadius: {
        'card': '20px',
        'card-lg': '24px',
        'card-sm': '16px',
        'card-xl': '32px',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(57, 120, 232, 0.08)',
        'soft-lg': '0 12px 36px -4px rgba(23, 33, 59, 0.1)',
        'soft-xl': '0 24px 50px -8px rgba(23, 33, 59, 0.14)',
        'glow-primary': '0 0 25px rgba(57, 120, 232, 0.35)',
        'glow-cyan': '0 0 25px rgba(34, 198, 214, 0.35)',
        'glow-violet': '0 0 25px rgba(128, 98, 217, 0.35)',
        'glow-coral': '0 0 25px rgba(255, 147, 107, 0.35)',
        'glow-mint': '0 0 25px rgba(84, 205, 160, 0.35)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
