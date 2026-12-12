# Tamil Chords Atlas

Vue app backed by Firebase Authentication and the `catalog` Firestore database in
`tamil-chord-atlas` (Standard edition, `asia-south1`). The previous default
database was deleted at the owner's request. Authentication accounts were kept.

## Development

Run `npm install` and `npm run dev`. The app uses the live Firebase project by
default. Song submissions require an existing Firebase account. Catalog reads
are public. There is no sample-data fallback or seed step.

Sheets contain version, title, Tamil title, film, composer, key, inline-chord
format and content. Firestore adds `submittedBy` (Firebase UID) and `submittedAt`
(server timestamp). These records are publicly readable; do not add private
profile fields. Submitters can edit their own songs from **My songs** in the main navigation.
Updates preserve the original submitter and submission date; deletes are denied.
The My songs page queries only the signed-in user’s submissions, newest first.

## Verification and deployment

- `npm test`: sheet normalization, validation and parsing.
- `npm run test:rules`: Firestore emulator tests (Firebase CLI and Java 21+ required).
  Tests use the isolated `demo-tamil-chord-atlas` project and do not write live data.
- `npm run build`: production bundle.
- `npm run test:live`: opt-in, read-only check of the exact My songs query against
  the live `catalog` database. Run after deploying indexes and waiting for READY;
  this uses server reads, since cached data and emulator tests cannot verify index readiness.
- `firebase deploy --only firestore --project tamil-chord-atlas`: deploy rules and
  indexes for the named `catalog` database. Deploy these before releasing the app
  and wait for the `submittedBy` / `submittedAt` composite index to finish building.

To use local Firestore manually, run `firebase emulators:start --only firestore`
and start Vite with `VITE_FIRESTORE_EMULATOR=true npm run dev`. Authentication
still uses the configured Firebase project. Emulator song data stays local.

## Chrome browser checks

Use Google Chrome through CDP for UI verification (see `AGENTS.md`). For tests
that submit or edit songs, start local services with
`firebase emulators:start --only firestore,auth --project tamil-chord-atlas`, then
run `VITE_FIRESTORE_EMULATOR=true VITE_AUTH_EMULATOR=true npm run dev`.
The Auth emulator uses port 9099; both flags are opt-in and leave production
configuration unchanged. Use local test accounts for this session.

## Search indexing

Firebase Hosting runs the tests and production build before deployment.
The build needs network access to read the public catalog from Firestore.
It generates the catalog, song pages, sitemap.xml and robots.txt in dist.
The canonical host is set in src/seo.js. New and edited songs appear in
the interactive app immediately and in static HTML on the next hosting
build and deployment. Never deploy a build made with emulator data.
