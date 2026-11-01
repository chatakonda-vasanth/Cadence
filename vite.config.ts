import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: false,
    allowedHosts: [
      'pv-a58f06e52a3a-0b36bfc3-771f-484d-b179-2792d874b122.style.dev',
      'localhost',
      '127.0.0.1',
    ],
  },
})
