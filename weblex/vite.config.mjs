import { defineConfig } from 'vite'
import tailwindcss from 'tailwindcss'

const tokens = [
  'background', 'foreground', 'primary', 'primary-foreground',
  'secondary', 'secondary-foreground', 'muted', 'muted-foreground', 'border',
]

export default defineConfig({
  root: 'weblex',
  base: './',
  publicDir: false,
  css: {
    postcss: {
      plugins: [
        tailwindcss({
          content: ['./weblex/*.{html,tsx}'],
          theme: {
            extend: {
              colors: Object.fromEntries(tokens.map(token => [token, 'hsl(var(--' + token + '))'])),
            },
          },
        }),
      ],
    },
  },
  build: { outDir: '../dist', emptyOutDir: true },
})

