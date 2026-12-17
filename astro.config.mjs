import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ajay.with-context.co',
  trailingSlash: 'always',
  markdown: { syntaxHighlight: false },
});
