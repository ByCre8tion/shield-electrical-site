import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://shieldelectrical.com',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always', format: 'directory', assets: 'assets' },
  compressHTML: true,
  devToolbar: { enabled: false },
});
