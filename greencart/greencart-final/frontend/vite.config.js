import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During development (npm run dev) the API, styles, scripts and images
// come from the Express server on port 5000.
const backend = 'http://localhost:5000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': backend, '/css': backend, '/js': backend, '/img': backend },
  },
  build: { outDir: 'dist', emptyOutDir: true },
});
