/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Manrope", "sans-serif"],
      },
      colors: {
        ink: "#090b14",
        panel: "#111522",
        violet: "#8b5cf6",
        electric: "#7068ff",
        mint: "#38d9a9",
        ember: "#ff7187",
        amber: "#f7ba54",
      },
      boxShadow: {
        glow: "0 0 42px rgba(112, 104, 255, .18)",
      },
    },
  },
  plugins: [],
};
