/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0d1117',
          900: '#161b22',
          700: '#21262d',
          500: '#30363d',
          300: '#8b949e',
          200: '#d8dee6',
          100: '#c9d1d9',
          50:  '#f0f6fc',
        },
        tide: {
          700: '#0a3d62',
          500: '#1565a8',
          400: '#1d7fcf',
          200: '#a8d4f5',
          100: '#daeeff',
          50:  '#f0f8ff',
        },
        surface: '#ffffff',
      },
      fontFamily: {
        display: ['"DM Sans"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        full: '9999px',
      },
      boxShadow: {
        card: '0 1px 4px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.05)',
        raise: '0 4px 16px rgba(0,0,0,0.10), 0 0 0 1px rgba(0,0,0,0.05)',
        focus: '0 0 0 3px rgba(29,127,207,0.30)',
      },
    },
  },
  plugins: [],
}
