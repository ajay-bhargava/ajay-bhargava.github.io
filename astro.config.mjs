import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://with-context.co',
  trailingSlash: 'always',
  markdown: { syntaxHighlight: false },
});
