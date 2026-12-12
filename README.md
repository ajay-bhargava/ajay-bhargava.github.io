# Ajay’s letter

Static Astro site served by Cloudflare Workers Static Assets. Use Node 24.22+ LTS (24.x) or a version supported by the pinned `cf` CLI. Install with `npm ci` and start with `npm run dev`.

- `npm run format` applies Biome formatting and safe fixes.
- `npm run check` runs Astro diagnostics, strict TypeScript including JS build scripts, Biome, type-aware Oxlint, the static build and the hosting audit. Markdown metadata is validated with Zod during the build.
- `npm run preview` serves an existing build locally. `npm run deploy:check` runs the checks and a Cloudflare dry run without uploading.
- `npm run preview:deploy` uploads an approved public, noindex preview named `review` without changing production routing.
- `npm run deploy` runs the same checks and **publishes to https://with-context.co**. `cloudflare.config.ts` binds only that apex to `ajay-letter`. Verify the authenticated `cf` account before deploying and check production routes afterward. Git pushes do not deploy.

Edit `src/pages/index.astro` for the letter, `work.astro` for projects, `consulting.astro` and `content/disclosures.md` for consulting. `content/experience.json` generates both the HTML CV and the PDF (restart dev after CV changes). Add essays to `content/posts/slug.md` with title, quoted YYYY-MM-DD date, and description. Preserve published slugs. Media in `public/media` must be used and safe for public distribution. The writing page and RSS feed are generated; no newsletter account required.

`npm run audit:hosting` checks an existing dist for old hosting references, unused local media, broken page links and fragments, missing historical posts, feed counts and PDF presence. This is a static regression check, not a cloud inventory or permission to delete. Cloudflare `_redirects` rules require Workers, not the Astro dev server.
