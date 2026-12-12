# Portfolio release and retirement checklist

`npm run audit:hosting` checks static files and lists open tasks. It cannot verify traffic, billing, email delivery or DNS delegation. Keep account details, DNS exports, private operational logs and rollback files outside this public repository.

- [x] Replace al-folio and its build workflows with one static site. Keep the existing article slugs, local media and a single CV data source.
- [x] Verify the Cloudflare preview, including the four articles, redirects, images, PDF and feed.
- [x] Verify production routing and HTTPS at `with-context.co`. All 26 published pages, media, feed and PDF matched the build; legacy path redirects and 404 behavior passed.
- [ ] Protect inbound links: test old article and consulting URLs before retiring the old hosts. Keep the GitHub Pages branch until redirects are verified.
- [ ] Verify DNS propagation and inbound/outbound mail, and allow old nameserver caches to expire before removing former hosted zones.
- [ ] Check logs, other consumers and rollback options before decommissioning any remaining resources. Retire the review preview when no longer needed.
