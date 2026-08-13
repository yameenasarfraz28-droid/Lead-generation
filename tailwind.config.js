/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#FBF0DC",
        paper: "#211F1A",
        signal: "#0E7C4A",
        signalDim: "#0B5D38",
        amber: "#C9962E",
        red: "#9B2C2C",
        line: "#E3D2A6",
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
