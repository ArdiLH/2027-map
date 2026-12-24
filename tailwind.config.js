export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#FFFBF5',
        ink: '#171412',
        mute: '#786D63',
        orange: '#FF993F',
        cream: '#FFF4E2',
        gold: '#FEDA82',
        lime: '#D9F27C',
        line: '#EADFCE',
        ok: '#68B684',
        warn: '#FF993F',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
}
