import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('@ionic')) return 'ionic'
          if (id.includes('antd')) return 'antd'
          if (id.includes('framer-motion')) return 'framer-motion'
          if (id.includes('lodash')) return 'lodash'
          if (id.includes('react-router')) return 'react-router'
          if (id.includes('react-dom') || id.includes('/react/')) return 'react'
        },
      },
    },
    // antd + @ionic/react are large; main app code is split per route (see build output)
    chunkSizeWarningLimit: 1200,
  },
})
