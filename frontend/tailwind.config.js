/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'system-ui', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        // Notion design tokens
        canvas:       '#ffffff',
        'canvas-soft':'#f6f5f4',
        hairline:     '#e6e6e6',
        ink:          '#000000',
        'ink-sec':    '#31302e',
        'ink-muted':  '#615d59',
        'ink-faint':  '#a39e98',
        primary:      '#0075de',
        'primary-active': '#005bab',
        secondary:    '#213183',
        // Sticker palette
        'accent-sky':    '#62aef0',
        'accent-purple': '#d6b6f6',
        'accent-pink':   '#ff64c8',
        'accent-orange': '#dd5b00',
        'accent-teal':   '#2a9d99',
        'accent-green':  '#1aae39',
      },
      borderRadius: {
        'notion-xs': '4px',
        'notion-sm': '5px',
        'notion-md': '8px',
        'notion-lg': '12px',
        'notion-xl': '16px',
      },
    },
  },
  plugins: [],
}
