import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        qiushi: {
          deep: '#003F88',
          hover: '#00326D',
          DEFAULT: '#0B5CAD',
          50: '#EEF5FD',
          100: '#D6E6F8',
        },
        zhaixing: {
          amber: '#C97A00',
          bar: '#F2A20C',
          soft: '#FEF6E6',
          line: '#F5DFB0',
        },
        ink: {
          DEFAULT: '#16202C',
          secondary: '#424D5C',
          muted: '#647080',
          faint: '#8C96A4',
        },
        line: {
          DEFAULT: '#E8ECF1',
          soft: '#F0F2F5',
          strong: '#D5DCE4',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          subtle: '#F7F9FB',
          hover: '#F2F5F9',
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Noto Sans SC"', '"PingFang SC"', '"HarmonyOS Sans SC"', '"Microsoft YaHei UI"', 'sans-serif'],
        serif: ['"Noto Serif SC"', '"Source Han Serif SC"', '"STZhongsong"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', '"Cascadia Mono"', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
