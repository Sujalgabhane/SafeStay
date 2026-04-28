import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@shared/types': path.resolve(__dirname, '../../shared/types/index.ts'),
      '@shared/utils': path.resolve(__dirname, '../../shared/utils/index.ts'),
      '@shared/constants': path.resolve(__dirname, '../../shared/constants/index.ts'),
    },
  },
  server: {
    port: 5173,
  },
})
