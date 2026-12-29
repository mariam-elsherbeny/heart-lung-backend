module.exports = {
  content: ["docs/*.html", "docs/js/*.js"],
  theme: {
    extend: {
      colors: { pastel1: "#f5f6f8", pastel2: "#ecf0f3", pastel3: "#b3d6e7", pastel4: "#abcbdd", pastel5: "#f0f9ff", heading: "#49788c" },
      animation: { blob: "blob 10s infinite ease-in-out" },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};
