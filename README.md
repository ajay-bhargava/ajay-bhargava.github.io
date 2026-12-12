# Ajay’s letter

Static Astro site. Node 22.12+ or current LTS. Run `npm ci`, `npm run dev` or `npm run build && npm run preview`. `npm run deploy:check` validates a local Workers bundle without uploading. `npm run deploy` is a real deployment: only after account, review and cutover approval. Configuration does not attach DNS or custom domains. Check `RETIREMENT.md` before and after every release.

For an approved Cloudflare preview only, build first and use the authenticated `cf` CLI from this project root: `cf previews deploy ./dist --preview-name review`. The directory form uses the package name (`ajay-letter`), not `--worker`. Reuse the same preview name. This uploads public files to a noindex URL; it does not change production DNS. Verify the preview and update the ledger before cutover.

Edit `src/pages/index.astro` for the letter, `work.astro` for projects, `consulting.astro` and `content/disclosures.md` for consulting. `content/experience.json` generates both the HTML CV and the PDF (restart dev after CV changes). Add essays to `content/posts/slug.md` with title, quoted YYYY-MM-DD date, and description. Preserve published slugs. Media in `public/media` must be used and safe for public distribution. The writing page and RSS feed are generated; no newsletter account required.

`npm run audit:hosting` checks an existing dist for old hosting references, unused local media, broken page links and fragments, missing historical posts, feed counts and PDF presence. This is a static regression check, not a cloud inventory or permission to delete. Cloudflare `_redirects` rules require Workers, not the Astro dev server.
