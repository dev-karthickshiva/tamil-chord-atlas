# Project instructions

- Test browser UI changes in Google Chrome using the Chrome DevTools Protocol (CDP).
- Run the relevant project tests and production build alongside browser checks.
- Use local Firebase emulators for browser tests that create or edit songs; keep test data out of the live project.
- For PWA changes, verify installation, offline behavior, and update handling in Chrome via CDP, including preservation of unsaved edits.

- For new or changed Firestore queries, verify required indexes are READY and run the exact query against the live database using read-only checks before calling the feature verified. Emulator tests alone do not validate production composite indexes.

## SEO

- Every new feature must be SEO-friendly. Decide which views are public. Give public content stable URLs, crawlable links, meaningful headings, descriptive titles and summaries, canonical URLs and appropriate structured data. Keep account, editing, duplicate and missing views out of the index and sitemap.
- Automate SEO through the shared metadata helpers in src/seo.js and the production build in scripts/seo.js. Generate public HTML, metadata, robots.txt and sitemap.xml from the same public data. Never maintain per-song tags or URL lists manually or embed account data.
- Extend automated SEO tests for new routes and content types. Run npm test and npm run build, inspect generated HTML without JavaScript and verify rendered metadata, direct visits and navigation in Chrome via CDP. Rebuild before hosting deployment to refresh the catalog snapshot.
