export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"]
      },
      colors: {
        ink: "#10151f",
        graphite: "#151b25",
        mint: "#62d9a5",
        amber: "#f6c85f",
        coral: "#ff7a66",
        cobalt: "#4f8cff"
      },
      boxShadow: {
        glow: "0 20px 70px rgba(79, 140, 255, 0.18)"
      }
    }
  },
  plugins: []
};
