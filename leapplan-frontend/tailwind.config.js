export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#5452E4', dark: '#1C1B64', light: '#EDEDFF' },
        accent: '#F97316',
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      borderRadius: { xl2: '16px', xl3: '20px' },
      boxShadow: {
        card: '0 4px 24px rgba(84,82,228,0.08)',
        focus: '0 0 0 3px rgba(84,82,228,0.15)',
      }
    }
  },
  plugins: []
}
