/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    // rem-based breakpoints scale with browser zoom and text size,
    // so zooming in moves the page into its tablet/phone layout cleanly.
    screens: {
      sm: '40rem', // 640px
      md: '48rem', // 768px
      lg: '64rem', // 1024px
      xl: '80rem', // 1280px
    },
    extend: {
      // All colours come from CSS variables, so the theme switch flips them.
      colors: {
        page: 'rgb(var(--c-page) / <alpha-value>)',
        soft: 'rgb(var(--c-soft) / <alpha-value>)',
        tint: 'rgb(var(--c-tint) / <alpha-value>)',
        card: 'rgb(var(--c-card) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        body: 'rgb(var(--c-body) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        brand: 'rgb(var(--c-brand) / <alpha-value>)',
        'brand-strong': 'rgb(var(--c-brand-strong) / <alpha-value>)',
        sky: 'rgb(var(--c-sky) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Manrope', '"DM Sans"', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        page: '77rem',
      },
    },
  },
  plugins: [],
}
