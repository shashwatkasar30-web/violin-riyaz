import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  // the public build has relative paths (GitHub Pages serves from a subfolder) and no public/ folder (the book scans)
  ...(mode === 'pages' ? { base: './', publicDir: false as const, build: { outDir: 'dist-pages' } } : {}),
  // Listens on this computer only. Phones and tablets arrive through `tailscale serve`, which sends a *.ts.net host name.
  server: { port: 5173, strictPort: true, host: '127.0.0.1', allowedHosts: ['.ts.net'] },
}));
