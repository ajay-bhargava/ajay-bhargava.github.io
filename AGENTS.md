# Portfolio content updates

Whenever Ajay asks to update the website, homepage, portfolio or blog with new content, **run `npm run articles` from this repository first**. It checks the private sibling `../writing` repository’s remote `main`, including articles pushed from other machines or Rex sessions. If discovery fails, report it; don't assume there are no new posts.

- Match requested pieces to the discovered `PROJECT/SLUG` IDs. Report other new candidates without publishing them. `slug exists` is a filename match, not a revision check.
- Use the writeup skill for private review and handoff. Only import a revision approved for public use. A public PR and its Cloudflare preview expose the article before merge. Never copy private notes, transcripts or credentials.
- From a clean review branch, run `npm run articles -- PROJECT/SLUG YYYY-MM-DD APPROVED_SHA256` for each approved handoff. This creates a local commit only. Preserve existing URLs and review updates to existing posts manually.
- Use fenced `ascii` diagrams, up to 40 columns. Keep the homepage a letter: only its inline writing paragraph should change with new articles, never add a separate list. Verify the latest link, `/writing/`, article URLs and RSS. Run `npm run check` after any edits.
- Follow the requested PR workflow. Do not merge, deploy to production or mirror to Substack without approval.
