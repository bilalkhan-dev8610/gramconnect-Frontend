import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      '@'           : path.resolve(__dirname, './src'),
      '@components' : path.resolve(__dirname, './src/components'),
      '@pages'      : path.resolve(__dirname, './src/pages'),
      '@hooks'      : path.resolve(__dirname, './src/hooks'),
      '@store'      : path.resolve(__dirname, './src/store'),
      '@services'   : path.resolve(__dirname, './src/services'),
      '@utils'      : path.resolve(__dirname, './src/utils'),
      '@constants'  : path.resolve(__dirname, './src/constants'),
      '@assets'     : path.resolve(__dirname, './src/assets'),
      '@socket'     : path.resolve(__dirname, './src/socket'),
    },
  },

  server: {
    port: 5173,
    // Proxy API + WebSocket to backend in dev (avoids CORS in development)
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
      '/socket.io': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        ws: true, // WebSocket proxy
      },
    },
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
    // Split vendor chunks for better caching
    rollupOptions: {
      output: {
        manualChunks: {
          vendor        : ['react', 'react-dom', 'react-router-dom'],
          state         : ['zustand'],
          forms         : ['react-hook-form', 'zod', '@hookform/resolvers'],
          ui            : ['lucide-react', 'react-hot-toast'],
          charts        : ['recharts'],
          socket        : ['socket.io-client'],
          http          : ['axios'],
          dateUtils     : ['date-fns'],
        },
      },
    },
  },
});
