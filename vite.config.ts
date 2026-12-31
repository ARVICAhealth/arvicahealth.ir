import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import { MANIFEST, staticRouteShells } from './scripts/staticRouteShells.ts';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      staticRouteShells(),
    ],
    build: {
      manifest: MANIFEST,
      // On unreliable connections, many tiny shared icon modules impose more
      // independent transfers than the bytes they save. Inline only eligible
      // small common chunks; keep route and dialog boundaries lazy.
      rolldownOptions: {
        output: {
          codeSplitting: { inlineChunks: { maxSize: 2048, maxDuplicatedSize: 8192 } },
          // Rolldown can label the shared entry chunk with the checkout name.
          // Keep filenames stable and within the existing CDN/release allowlist.
          assetFileNames: asset => {
            const name = path.parse(asset.names[0] ?? 'asset').name;
            const stable = name === path.basename(import.meta.dirname) ? 'site-shell' : name.replace(/[^A-Za-z0-9_-]/g, '-');
            return 'assets/' + stable + '-[hash][extname]';
          },
          chunkFileNames: chunk => {
            const name = chunk.name === path.basename(import.meta.dirname) ? 'site-shell' : chunk.name;
            return `assets/${name.replace(/[^A-Za-z0-9_-]/g, '-')}-[hash].js`;
          },
        },
      },
    },
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
