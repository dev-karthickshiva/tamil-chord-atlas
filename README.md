# Tamil Chord Atlas

[Tamil Chord Atlas](https://tamil-chord-atlas.web.app) is a growing collection of Tamil song chords and lyrics. Find a song, open its chord sheet, and play along with the music you love.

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
