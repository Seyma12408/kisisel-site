import { defineConfig } from 'vite';

// Statik site: build çıktısı dist/ klasörüne gider, sunucuya bu klasörün içi yüklenir.
export default defineConfig({
  base: '/',
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2022' },
});
