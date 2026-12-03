# Tamil Chord Atlas

A mobile-first public catalog for Tamil song chords, with an administrator-only publishing workflow. This repository currently contains the bootstrap only: public placeholder and a locked admin placeholder. Search, sign-in, publishing, and PWA support are future increments.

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

Firebase project: `tamil-chord-atlas`; web app registered. The default Firestore database is provisioned in Mumbai (`asia-south1`), Standard edition. Google sign-in is enabled in Firebase; application sign-in and administrator authorization remain to be implemented. `firebase.json` configures local Hosting, Authentication, and Firestore emulators; the rules currently deny every client operation. The app does not yet connect to Firebase. Do not deploy until rules and admin authorization are implemented and reviewed.

See [the PRD](docs/PRD.md), [proposed backlog](docs/BACKLOG.md), and [Jira project](https://karthickshiva.atlassian.net/jira/software/projects/TCA/boards/1). Never commit secrets, credentials, copyrighted lyrics, or source content without permission. Sample content must be original and synthetic.
