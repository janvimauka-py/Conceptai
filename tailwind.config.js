/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Balanced Engineering Studio Palette (Section 15)
        studioBg: "#F1F3F6",
        studioPrimary: {
          DEFAULT: "#526FC4",
          hover: "#415CB0",
          light: "#EBEEF8",
        },
        studioSecondary: {
          DEFAULT: "#70BFC1",
          hover: "#58A9AB",
          light: "#EBF6F7",
        },
        studioText: {
          DEFAULT: "#22283A",
          muted: "#5A637A",
          subtle: "#8B93A7",
        },
        studioSuccess: "#319B70",
        studioWarning: "#D99B42",
        studioDanger: "#D85D65",

        // Harmonized ConceptAI Core Tokens (preserving existing Home/LogicArena/Progress pages)
        conceptBg: "#F1F3F6",
        conceptPrimary: {
          DEFAULT: "#526FC4",
          hover: "#415CB0",
          light: "#EBEEF8",
          dark: "#2C4282",
        },
        conceptSecondary: {
          DEFAULT: "#70BFC1",
          hover: "#58A9AB",
          light: "#EBF6F7",
          dark: "#3A7C7E",
        },
        conceptAccent: {
          DEFAULT: "#7F6CD9",
          hover: "#6A56C4",
          light: "#F1EFFB",
        },
        conceptText: {
          DEFAULT: "#22283A",
          muted: "#5A637A",
          subtle: "#8B93A7",
        },
        conceptSuccess: {
          DEFAULT: "#319B70",
          light: "#EAF7F1",
          hover: "#26805B",
        },
        conceptDanger: {
          DEFAULT: "#D85D65",
          light: "#FDEEEF",
          hover: "#C04850",
        },
        conceptWarning: {
          DEFAULT: "#D99B42",
          light: "#FDF5EA",
        },
        conceptCard: "#FFFFFF",

        // Legacy color token aliases for seamless backwards compatibility
        electricBlue: { DEFAULT: "#526FC4", hover: "#415CB0", light: "#EBEEF8" },
        vibrantViolet: { DEFAULT: "#7F6CD9", hover: "#6A56C4", light: "#F1EFFB" },
        aquaCyan: { DEFAULT: "#70BFC1", hover: "#58A9AB", light: "#EBF6F7" },
        coralOrange: { DEFAULT: "#D85D65", hover: "#C04850", light: "#FDEEEF" },
        mintGreen: { DEFAULT: "#319B70", hover: "#26805B", light: "#EAF7F1" },
        softLavender: { DEFAULT: "#EAE6FA", dark: "#C8BEF0" },
        deepNavy: { DEFAULT: "#22283A", surface: "#2B3249", card: "#333C57" },
      },
      borderRadius: {
        'card': '16px',
        'card-lg': '20px',
        'card-sm': '12px',
        'card-xl': '24px',
      },
      boxShadow: {
        'soft': '0 2px 14px -2px rgba(34, 40, 58, 0.06)',
        'soft-lg': '0 8px 28px -4px rgba(34, 40, 58, 0.09)',
        'soft-xl': '0 18px 42px -6px rgba(34, 40, 58, 0.12)',
        'glow-primary': '0 0 18px rgba(82, 111, 196, 0.25)',
        'glow-cyan': '0 0 18px rgba(112, 191, 193, 0.25)',
        'glow-violet': '0 0 18px rgba(127, 108, 217, 0.25)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
