import { fetchCatalog, catalogIndex } from './catalog.js'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { escapeHtml as html, publicPageHtml, origin, songPath, songDetailsHtml, llmsText, privacyPolicyHtml, editorialPageHtml } from '../src/seo.js'
import { privacyPolicy } from '../src/privacy.js'
import { editorialPages } from '../src/editorial.js'
import { selectFeaturedSong } from '../src/featuredSong.js'

{
  const songs = await fetchCatalog()
  const template = await readFile('dist/index.html', 'utf8')
  async function render(path, body, song, view) {
    await mkdir('dist' + path, { recursive: true })
    const page = publicPageHtml(template, body, song, view)
    await writeFile('dist' + path + 'index.html', page)
  }
  const links = []
  const urls = [origin + '/', origin + '/catalog/', origin + '/request/', origin + privacyPolicy.path]
  for (const song of songs) {
    const path = songPath(song.id)
    const name = html(song.title)
    const details = html([song.film, song.composer, song.key].filter(Boolean).join(' · '))
    links.push(`<li><a href="${path}">${name}</a> ${details}</li>`)
    urls.push(origin + path)
    const labeledDetails = songDetailsHtml(song)
    await render(path, `<a href="/catalog/">Browse all songs</a><h1>${name}</h1>${labeledDetails}
      <h2>Chords &amp; Lyrics</h2><pre>${html(song.content)}</pre>${song.footnote?.trim() ? `<h2>Footnote</h2><p style="white-space:pre-wrap">${html(song.footnote)}</p>` : ''}`, song)
  }
  const featured = selectFeaturedSong(songs)
  const featuredSection = featured
    ? `<section><h2>Featured Song</h2><a href="${songPath(featured.id)}">${html(featured.title)}</a></section>`
    : ''
  await render('/', `<h1>Tamil Song Chords &amp; Lyrics</h1><p>Find a song and play it your way. Learn chord reading, guitar, keyboard, transposition, and rhythm with our original <a href="/learn/">playing guides</a>.</p><a href="/catalog/">Browse all songs</a>${featuredSection}<h2>Recently added</h2><ul>${links.slice(0, 5).join('')}</ul>`)
  await render('/catalog/', `<h1>Browse all songs</h1><ul>${links.join('')}</ul>`, null, 'catalog')
  await render('/request/', `<h1>Request Tamil song chords</h1><p>Looking for a song? Search the catalog, or request a chord sheet.</p><a href="/catalog/">Browse all songs</a>`, null, 'request')
  await render(privacyPolicy.path, privacyPolicyHtml(), null, 'privacy')
  for (const page of editorialPages) {
    urls.push(origin + page.path)
    await render(page.path, editorialPageHtml(page), null, page.id)
  }
  await writeFile('dist/catalog-index.json', JSON.stringify(catalogIndex(songs)))
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${html(url)}</loc></url>`).join('\n')}
</urlset>\n`)
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`)
  await writeFile('dist/llms.txt', llmsText())
  console.log(`Generated ${urls.length} public pages and sitemap`)
}
