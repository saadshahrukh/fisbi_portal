/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        poppins: ["Poppins", "sans-serif"],
      },
      colors: {
        golden: "#ffb703",
        "titan-white": "#f2f2ff",
        white: "#ffffff",
        "dark-slate-blue": {
          DEFAULT: "#33368c",
          50: "#eef3ff",
          100: "#e0e9ff",
          200: "#c7d6fe",
          300: "#a6bafb",
          400: "#8295f7",
          500: "#6471f0",
          600: "#4749e4",
          700: "#3a39c9",
          800: "#3132a2",
          900: "#33368c",
          950: "#1b1b4b",
        },
        gray: {
          DEFAULT: "#454545",
          50: "#f6f6f6",
          100: "#e7e7e7",
          200: "#d1d1d1",
          300: "#b0b0b0",
          400: "#888888",
          500: "#6d6d6d",
          600: "#5d5d5d",
          700: "#4f4f4f",
          800: "#454545",
          900: "#3d3d3d",
          950: "#111111",
        },
        gradient: {
          "blue-gradient": "linear-gradient(0deg, #33368c 0%, #1b1b4b 100%)",
          "gray-gradient": "linear-gradient(0deg, #fafafa 52%, #ffffffd9 100%)",
        },
        red: {
          DEFAULT: "#FF4444",
        },
        cool: {
          DEFAULT: "#0052BD",
        },
      },
      screens: {
        xs: "480px",
        sm: "640px",  // Changed from `ss` to `sm` for standardization
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1700px",
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};
