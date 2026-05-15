/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#0d1117',
        panel: '#161b22',
        border: '#21262d',
        muted: '#7d8590',
        'text-primary': '#e6edf3',
        green: { DEFAULT: '#3fb950', dim: '#1a3a1e' },
        red: { DEFAULT: '#f85149', dim: '#3a1a1a' },
        blue: { DEFAULT: '#58a6ff', dim: '#1a2a3a' },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Cascadia Code', 'monospace'],
      },
    },
  },
  plugins: [],
};
