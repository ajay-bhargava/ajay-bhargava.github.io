import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'ajay-letter',
    compatibilityDate: '2026-01-01',
    domains: ['with-context.co', 'ajay.with-context.co'],
    workersDev: false,
    previewUrls: true,
    assets: { htmlHandling: 'auto-trailing-slash', notFoundHandling: '404-page' },
  },
});
