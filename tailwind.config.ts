import type { Config } from 'tailwindcss'
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        sidebar: '#0a0a0a',
        'sidebar-hover': 'rgba(255,255,255,0.06)',
        'sidebar-active': 'rgba(255,255,255,0.12)',
        'sidebar-text': 'rgba(255,255,255,0.65)',
        'sidebar-text-active': '#ffffff',
        primary: '#000000',
        'primary-hover': '#1a1a1a',
        'primary-light': '#f4f4f4',
        'page-bg': '#f6f6f7',
        'card-border': '#e1e3e5',
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      borderColor: { DEFAULT: '#e1e3e5' },
    },
  },
  plugins: [],
}
export default config
