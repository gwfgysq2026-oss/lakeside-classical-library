/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: ['class', '[data-global-theme="night"]'],
  theme: {
    extend: {
      colors: {
        parchment: 'var(--bg-parchment)',
        parchmentAlt: 'var(--bg-parchment-alt)',
        ink: 'var(--text-ink)',
        inkMuted: 'var(--text-ink-muted)',
        gold: 'var(--accent-gold)',
        goldSoft: 'var(--accent-gold-soft)',
        lake: 'var(--accent-lake)',
        rice: 'var(--text-rice)',
        borderSilk: 'var(--border-silk)',
      },
      fontFamily: {
        serifClassic: ['"Noto Serif SC"', '"Songti SC"', '"STSong"', 'Georgia', 'serif'],
        sansClean: ['"Inter"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
      boxShadow: {
        study: '0 10px 30px -12px var(--shadow-study)',
        card: '0 4px 18px -6px var(--shadow-card)',
      },
    },
  },
  plugins: [],
};