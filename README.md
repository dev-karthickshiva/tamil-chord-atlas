# Tamil Chord Atlas

[Tamil Chord Atlas](https://tamilchordatlas.in) is a growing collection of Tamil song chords and lyrics. Find a song, open its chord sheet, and play along with the music you love.

## Explore and play

- Browse the song collection or search by title, film, composer, or key.
- View chord sheets with Tamil or romanized lyrics, along with song details.
- Transpose chords up or down and adjust the text size to suit your playing.
- Share a song using its own link, and choose between light and dark themes.

## Share a song

Sign in with an existing account to contribute a chord sheet. Enter the song details and paste the lyrics and chords, or upload a plain-text chord sheet or Atlas JSON file. Place chords in square brackets immediately before the lyrics where they begin, and use the preview to check your sheet before submitting it.

Submitted songs appear in the public collection. You can find and edit your own submissions under **My songs**.

## Deployment

Deploy manually with the Firebase CLI:

```sh
firebase deploy --only hosting
```

Firebase runs the tests and production build before publishing, including a fresh public catalog snapshot.

## Offline use

Install the app using your browser's install control. After an online visit, the most recently loaded catalog and up to 50 previously viewed public songs are available offline; saved copies can be out of date or removed by the browser. Sign-in and song changes require a connection. When an app update is ready, use **Update now** after finishing any work in the editor.

### Song-request Turnstile

The `/request/` page uses a managed Turnstile widget for
`tamilchordatlas.in`. The `request-worker/` Cloudflare Worker verifies tokens,
stores submissions in a free-tier D1 database, and serves the administrator
inbox only after validating the existing verified Firebase identity. Firebase
Hosting, the chord catalog and Firebase sign-in are unchanged. Do not deploy
the legacy Firebase Functions prototype in `functions/`.

Configure `VITE_TURNSTILE_SITE_KEY` and `VITE_REQUEST_API_URL` before building
Hosting. The production Worker needs the Turnstile secret as
`TURNSTILE_SECRET`, and a separate random `REQUEST_RATE_SECRET`, both as
Worker secrets, never as Vite settings. Apply the D1 migrations before live
deployment. With Worker dependencies installed, run
`node --test tests/requestWorker.test.js tests/turnstile.test.js` for the
request storage and verification tests.

## Instagram reel template

Use the [Instagram reel template](templates/instagram-reel/README.md) to create a silent, single-page lyrics-and-chords reel with Tamil Chord Atlas branding from supplied song text.
