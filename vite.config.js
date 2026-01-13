import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite configuration - this tells Vite how to build your app
export default defineConfig({
  plugins: [react()],
})
