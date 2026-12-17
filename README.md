# Ajay’s letter

Static Astro site served by Cloudflare Workers Static Assets. Use Node 24.22+ LTS (24.x) or a version supported by the pinned `cf` CLI. Install with `npm ci` and start with `npm run dev`.

- `npm run format` applies Biome formatting and safe fixes.
- `npm run check` runs Astro diagnostics, strict TypeScript including JS build scripts, Biome, type-aware Oxlint, the static build and the hosting audit. Markdown metadata is validated with Zod during the build.
- `npm run preview` serves an existing build locally. `npm run deploy:check` runs the checks and a Cloudflare dry run without uploading.
- `npm run preview:deploy` uploads an approved public, noindex preview named `review` without changing production routing.
- `npm run deploy` runs the same checks and **publishes to https://with-context.co**. `cloudflare.config.ts` binds only that apex to `ajay-letter`. Verify the authenticated `cf` account before deploying and check production routes afterward. Pushing to `main` also publishes via Actions once credentials are configured.

Edit `content/home.md` for the opening of the letter and `src/pages/index.astro` for the inline latest post and sign-off, `work.astro` for projects, `consulting.astro` and `content/disclosures.md` for consulting. `content/experience.json` generates both the HTML CV and the PDF (restart dev after CV changes). Add essays to `content/posts/slug.md` with title, quoted YYYY-MM-DD date, and description. Preserve published slugs. Media in `public/media` must be used and safe for public distribution. The writing page and RSS feed are generated; no newsletter account required.

Use fenced `ascii` blocks for diagrams (spaces, up to 40 columns). Link to source figures rather than embedding images. The shared layout follows the system theme by default; the theme button cycles through Catppuccin Latte, Mocha and system.

## Discover private articles locally

Run `npm run articles` from the portfolio. It fetches the sibling `../writing` repo’s `origin/main` without changing the working tree. It lists the last commit and ID for every `drafts/PROJECT/SLUG/article.md`, including work pushed from another device. “Slug exists” means the filename is taken, not that the two versions match. No private credentials go to public CI.

For a new article, sync the private checkout, review its writeup preview and get explicit approval for the exact public copy and date. Generate the private handoff with the writeup tool. Then, on a clean portfolio review branch:

```sh
npm run articles -- PROJECT/SLUG YYYY-MM-DD APPROVED_SHA256
```

This verifies the latest remote text against the approved preview hash and the local handoff. It runs checks and commits only the new post locally. On check failure the file stays uncommitted for review. Inspect `git show`, then push the branch when ready for a **public** PR. Never put a private draft, transcript or research ledger in this repo. Discovery is on demand, not a background service.

## GitHub Actions → Cloudflare

`.github/workflows/site.yml` runs `npm run check` on PRs targeting `main` and pushes to `main`. Each deploy uses that run’s checked `dist/` artifact. PRs test GitHub’s proposed merge; production rebuilds the actual `main` commit, not a potentially stale preview artifact.

1. Create GitHub environments `preview` and `production` under Settings → Environments. Restrict **production to `main`**. Only allow trusted collaborators to push branches in this repo: same-repo PRs can run changed workflows with preview credentials. Use required reviewers for preview if necessary. Fork and Dependabot PRs only run checks.
2. In **each environment**, add `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as secrets. Use separate account-scoped tokens with minimum Worker permissions; production must also be able to manage the configured custom domain. Treat any Workers write token as sensitive even if used only for previews. Never put the production token in repository secrets.
3. Require the `check` job in a `main` branch ruleset and require PRs before merging. Disable any competing automatic deployment for this Worker. Direct pushes to `main` otherwise deploy too.
4. Open a trusted PR and follow **View preview** in the GitHub Actions bot comment, **View deployment**, or the Actions job summary. `pr-<number>` is public. Successful pushes refresh the same comment with the deployed commit. Closing or merging deletes the preview and replaces the comment link with a removal notice. A failed check leaves the last good preview in place. If cleanup fails, retry the job or use `npx cf previews delete pr-123 --worker ajay-letter` with the correct PR number.

Cloudflare is the only deployment target. GitHub Pages is set to workflow-only publishing with no Pages deploy step; do not enable automatic publishing from the historical `gh-pages` branch.

`npm run audit:hosting` checks an existing dist for old hosting references, unused local media, broken page links and fragments, missing historical posts, feed counts and PDF presence. This is a static regression check, not a cloud inventory or permission to delete. Cloudflare `_redirects` rules require Workers, not the Astro dev server.
