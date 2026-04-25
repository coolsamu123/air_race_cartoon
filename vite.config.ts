import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Deployed under https://odara.rs/musclerace/. The trailing slash
  // matters — Vite uses it to prefix every asset URL it generates.
  base: '/musclerace/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('framer-motion')) return 'framer-motion'
          if (id.includes('howler')) return 'audio'
          if (id.includes('canvas-confetti')) return 'confetti'
          return undefined
        },
      },
    },
  },
})
