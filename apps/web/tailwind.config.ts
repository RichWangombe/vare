import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        vare: {
          bg: '#020817',
          card: '#020617',
          accent: '#22c55e',
          accentSoft: '#172554',
        },
      },
    },
  },
  plugins: [],
};

export default config;
