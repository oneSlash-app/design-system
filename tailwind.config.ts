import type { Config } from "tailwindcss";

const designTokens = require('./designTokens');

const config: Config = {
  presets: [require('./dist/tailwind-preset.js')],
  darkMode: 'class',
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    // Parts drawn from internal/ (the chart frame); apps scan all of dist/
    "./internal/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-misc-scrollbar-bg': designTokens.colors.dark.background.default,
        'dark-misc-scrollbar-thumb': designTokens.colors.dark.background.accent200,
      },
    },
  },
  plugins: [
    require('tailwind-scrollbar'),
  ],
};
export default config;
