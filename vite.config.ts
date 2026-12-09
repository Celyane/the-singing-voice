import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Chemins relatifs : l'appli fonctionne quel que soit l'hébergeur (GitHub Pages, Netlify…).
  base: './',
})
