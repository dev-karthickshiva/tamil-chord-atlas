# Tamil Chord Atlas

A mobile-first public catalog for Tamil song chords, with an administrator-only publishing workflow. The public catalog supports title and alias prefix search, metadata filters and pagination. Admin sign-in, publishing, and PWA support are future increments.

## Local development

Requires Node.js 22 and npm. Install Java 21 to run Firestore emulator tests.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm run test:rules
```

Firebase project: `tamil-chord-atlas`; web app registered. The default Firestore database is provisioned in Mumbai (`asia-south1`), Standard edition. Google sign-in is enabled in Firebase; application sign-in and administrator authorization remain to be implemented. `firebase.json` configures local Hosting, Authentication, and Firestore emulators; the catalog reads published public projections from Firestore; all client writes and private collections are denied. Copy `.env.example` to `.env.local` and provide the registered web app configuration. Do not deploy until rules and admin authorization are implemented and reviewed.

See [the PRD](docs/PRD.md), [proposed backlog](docs/BACKLOG.md), and [Jira project](https://karthickshiva.atlassian.net/jira/software/projects/TCA/boards/1). Never commit secrets, credentials, copyrighted lyrics, or source content without permission. Sample content must be original and synthetic.

## Public catalog contract

Trusted backend publishing must atomically write a public-only `publishedSongs/{id}` projection with `status: "published"`, `title`, `aliases` (string array), `film`, `composer`, `singers` (string array), and `vocalCategory` (male, female, mixed, instrumental, or unknown). Never put drafts, private rights notes, jobs, or internal evidence in this collection: Firestore rules cannot hide fields within a readable document. To unpublish, delete the projection or change its status in a trusted backend operation. Client writes are denied even for admin claims. No publishing workflow is included yet.

The current MVP reads published records in batches and performs normalized matching, filtering and result pagination in the browser. This provides correct combined filters and alias prefix matching for a small catalog, but downloads the entire public catalog and requires a server-side search index for larger datasets.
