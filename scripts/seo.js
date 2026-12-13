import { catalogQuery } from '../src/services/catalogQuery.js'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { initializeApp, deleteApp } from 'firebase/app'
import { getFirestore, getDocsFromServer } from 'firebase/firestore'
import { escapeHtml as html, headHtml, origin, songPath } from '../src/seo.js'

const app = initializeApp({ projectId: 'tamil-chord-atlas' })
try {
  const db = getFirestore(app, 'catalog')
  const result = await getDocsFromServer(catalogQuery(db))
  const songs = result.docs.map(doc => ({ ...doc.data(), id: doc.id }))
  const template = await readFile('dist/index.html', 'utf8')
  if (!template.includes('<!--seo-->') || !template.includes('<div id="app"></div>')) {
    throw new Error('Missing SEO template markers')
  }
  async function render(path, body, song, view) {
    await mkdir('dist' + path, { recursive: true })
    const page = template.replace('<!--seo-->', () => headHtml(song, view))
      .replace('<div id="app"></div>', () => `<div id="app"><main>${body}</main></div>`)
    await writeFile('dist' + path + 'index.html', page)
  }
  const links = []
  const urls = [origin + '/', origin + '/catalog/']
  for (const song of songs) {
    const path = songPath(song.id)
    const name = html(song.title)
    const details = html([song.film, song.composer, song.key].filter(Boolean).join(' · '))
    links.push(`<li><a href="${path}">${name}</a> ${details}</li>`)
    urls.push(origin + path)
    await render(path, `<a href="/">Tamil Chords Atlas</a><h1>${name}</h1><p>${details}</p>
      <h2>Chords &amp; Lyrics</h2><pre>${html(song.content)}</pre>${song.footnote?.trim() ? `<h2>Footnote</h2><p style="white-space:pre-wrap">${html(song.footnote)}</p>` : ''}`, song)
  }
  await render('/', `<h1>Tamil Song Chords &amp; Lyrics</h1><p>Find a song and play it your way.</p><a href="/catalog/">Browse all songs</a><h2>Recently added</h2><ul>${links.slice(0, 5).join('')}</ul>`)
  await render('/catalog/', `<h1>Browse all songs</h1><ul>${links.join('')}</ul>`, null, 'catalog')
  await writeFile('dist/catalog-index.json', JSON.stringify(songs.map(({ id, title, film, composer, key }) => ({ id, title, film, composer, key }))))
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${html(url)}</loc></url>`).join('\n')}
</urlset>\n`)
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`)
  console.log(`Generated ${urls.length} public pages and sitemap`)
} finally {
  await deleteApp(app)
}
