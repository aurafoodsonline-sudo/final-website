import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        chili: "rgb(var(--color-chili, 193 68 14) / <alpha-value>)",
        turmeric: "rgb(var(--color-turmeric, 232 163 61) / <alpha-value>)",
        cardamom: "rgb(var(--color-cardamom, 107 142 78) / <alpha-value>)",
        cinnamon: "rgb(var(--color-cinnamon, 74 44 29) / <alpha-value>)",
        cream: "rgb(var(--color-cream, 251 243 231) / <alpha-value>)",
      },
      zIndex: { 1: "1" },
      animation: {
        // React Bits StarBorder
        "star-movement-bottom": "star-movement-bottom linear infinite alternate",
        "star-movement-top": "star-movement-top linear infinite alternate",
      },
      keyframes: {
        "star-movement-bottom": {
          "0%": { transform: "translate(0%, 0%)", opacity: "1" },
          "100%": { transform: "translate(-100%, 0%)", opacity: "0" },
        },
        "star-movement-top": {
          "0%": { transform: "translate(0%, 0%)", opacity: "1" },
          "100%": { transform: "translate(100%, 0%)", opacity: "0" },
        },
      },
      fontFamily: {
        heritage: ["var(--font-heritage)"],
        body: ["var(--font-body)"],
        script: ["var(--font-script)"],
        urheritage: ["var(--font-ur-heritage)"],
        urbody: ["var(--font-ur-body)"],
      },
    },
  },
  plugins: [],
};
export default config;
