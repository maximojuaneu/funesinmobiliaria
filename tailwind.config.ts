import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          green:  '#067148',
          hover:  '#045535',
          light:  '#e6f4ee',
        },
      },
      fontFamily: {
        sans:      ['var(--font-montserrat)', 'sans-serif'],
        eurostile: ['var(--font-eurostile)', 'var(--font-montserrat)', 'sans-serif'],
      },
      transitionTimingFunction: {
        soft: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      // Solo opacidad y la propiedad `translate` (se compone con las clases -translate-x-1/2 ya
      // existentes en vez de pisarlas, y no cuesta layout). Entradas únicamente: nada bloquea clics.
      keyframes: {
        fadeSoft:   { from: { opacity: '0' }, to: { opacity: '1' } },
        menuIn:     { from: { opacity: '0', translate: '0 -6px' }, to: { opacity: '1', translate: '0 0' } },
        riseIn:     { from: { opacity: '0', translate: '0 12px' }, to: { opacity: '1', translate: '0 0' } },
        sheetUp:    { from: { translate: '0 100%' }, to: { translate: '0 0' } },
        // Portada de la home: acercamiento lento de la foto y título que se revela desde abajo, línea por línea.
        heroZoom:   { from: { scale: '1' }, to: { scale: '1.08' } },
        heroLine:   { from: { translate: '0 105%' }, to: { translate: '0 0' } },
      },
      animation: {
        'page-enter':  'fadeSoft 350ms cubic-bezier(0.22, 1, 0.36, 1)',
        'fade-soft':   'fadeSoft 300ms ease-out',
        'menu-in':     'menuIn 250ms cubic-bezier(0.22, 1, 0.36, 1)',
        'rise-in':     'riseIn 350ms cubic-bezier(0.22, 1, 0.36, 1)',
        'sheet-up':    'sheetUp 400ms cubic-bezier(0.22, 1, 0.36, 1)',
        'hero-photo':  'fadeSoft 900ms ease-out, heroZoom 12s cubic-bezier(0.25, 0.5, 0.5, 1) forwards',
        'hero-line':   'heroLine 1s cubic-bezier(0.16, 1, 0.3, 1) backwards',
        'hero-fade':   'fadeSoft 900ms ease-out backwards',
        // `backwards`: las tarjetas con retraso se quedan ocultas hasta que les toca entrar.
        'card-in':     'riseIn 450ms cubic-bezier(0.22, 1, 0.36, 1) backwards',
        // El esqueleto espera 200 ms antes de aparecer: si la página carga rápido nunca se ve (sin parpadeo).
        'skeleton-in': 'fadeSoft 400ms ease-out 200ms both',
      },
    },
  },
  plugins: [],
}

export default config
