import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "on-primary-fixed": "#001a40",
        "tertiary-container": "#a875fc",
        "secondary-fixed-dim": "#7bdb80",
        "on-primary-container": "#00285b",
        "tertiary-fixed": "#ecdcff",
        "inverse-on-surface": "#2d3137",
        "surface-container-high": "#262a31",
        "on-primary": "#002f68",
        "surface-container-highest": "#31353c",
        "on-tertiary-fixed-variant": "#5a21ab",
        "on-primary-fixed-variant": "#004492",
        "secondary-fixed": "#97f999",
        "on-surface": "#dfe2eb",
        "secondary-container": "#007124",
        "error": "#ffb4ab",
        "tertiary": "#d5bbff",
        "inverse-surface": "#dfe2eb",
        "on-secondary-fixed": "#002106",
        "on-tertiary": "#41008b",
        "surface-bright": "#353940",
        "primary-fixed-dim": "#acc7ff",
        "primary-fixed": "#d7e2ff",
        "on-error": "#690005",
        "primary": "#acc7ff",
        "primary-container": "#498fff",
        "background": "#10141a",
        "surface-container": "#1c2026",
        "error-container": "#93000a",
        "inverse-primary": "#005bbf",
        "surface-tint": "#acc7ff",
        "on-tertiary-container": "#39007a",
        "on-secondary-fixed-variant": "#005319",
        "secondary": "#7bdb80",
        "on-secondary": "#00390e",
        "on-surface-variant": "#c1c6d6",
        "on-error-container": "#ffdad6",
        "outline-variant": "#414754",
        "on-secondary-container": "#91f294",
        "surface": "#10141a",
        "surface-variant": "#31353c",
        "surface-container-lowest": "#0a0e14",
        "tertiary-fixed-dim": "#d5bbff",
        "on-background": "#dfe2eb",
        "outline": "#8b909f",
        "surface-container-low": "#181c22",
        "on-tertiary-fixed": "#270058",
        "surface-dim": "#10141a"
      },
      fontFamily: {
        "headline": ["Google Sans", "sans-serif"],
        "body": ["Google Sans", "sans-serif"],
        "label": ["Google Sans", "sans-serif"],
        "sans": ["Google Sans", "sans-serif"]
      },
      borderRadius: {
        "DEFAULT": "0.125rem", 
        "lg": "0.25rem", 
        "xl": "0.5rem"
      },
    },
  },
  plugins: [
    require("@tailwindcss/typography"),
  ],
};
export default config;
