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

## Firebase Hosting deployment

After the deployment prerequisites and review above are complete, configure GitHub Actions for this repository:

1. Add repository variables `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID` using the registered Firebase web app configuration. The project ID must be `tamil-chord-atlas`. These values are embedded in the public web application.
2. Add the repository secret `FIREBASE_SERVICE_ACCOUNT_TAMIL_CHORD_ATLAS` containing the JSON key for a service account in `tamil-chord-atlas` with permission to deploy Firebase Hosting (for example, the Firebase Hosting Admin role). Keep the key out of the repository.

Once configured, pushes to `main` deploy Hosting after all checks pass. Pull requests run checks only. This workflow does not deploy Firestore rules or indexes; manage and review those separately.

See [the PRD](docs/PRD.md), [proposed backlog](docs/BACKLOG.md), and [Jira project](https://karthickshiva.atlassian.net/jira/software/projects/TCA/boards/1). Never commit secrets, credentials, copyrighted lyrics, or source content without permission. Sample content must be original and synthetic.
