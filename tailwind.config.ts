import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#f3ebdc",
        ink: "#1f2c34",
        muted: "#7d7465"
      },
      fontFamily: {
        display: ["ui-sans-serif", "system-ui", "\"PingFang SC\"", "\"Hiragino Sans GB\"", "sans-serif"],
        accent: ["ui-sans-serif", "system-ui", "\"PingFang SC\"", "\"Hiragino Sans GB\"", "sans-serif"],
        serif: ["ui-sans-serif", "system-ui", "\"PingFang SC\"", "\"Hiragino Sans GB\"", "sans-serif"],
        sans: ["ui-sans-serif", "system-ui", "\"PingFang SC\"", "\"Hiragino Sans GB\"", "sans-serif"]
      },
      letterSpacing: {
        widePlus: "0.08em"
      },
      boxShadow: {
        soft: "0 12px 40px rgba(76, 61, 42, 0.1)"
      }
    }
  },
  plugins: []
};

export default config;
