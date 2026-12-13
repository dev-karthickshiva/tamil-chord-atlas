import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'

// Capture the Vite shell before SEO replaces index.html with a public snapshot.
const shell = Buffer.from((await readFile('dist/index.html', 'utf8')).replace('<!--seo-->', '<meta name="robots" content="noindex">'))
await writeFile('dist/offline-shell.html', shell)
const assets = (await readdir('dist/assets')).map(name => `/assets/${name}`)
const files = ['/offline-shell.html', '/manifest.webmanifest', '/favicon.svg', '/icon-192.png', '/icon-512.png', ...assets]
const source = await readFile('src/sw.js', 'utf8')
const hash = createHash('sha256').update(shell).update(source)
for (const file of files.slice(1)) hash.update(await readFile(`dist${file}`))
const version = hash.digest('hex').slice(0, 16)
await writeFile('dist/sw.js', source.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(files)))
