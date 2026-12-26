import { privacyPolicy } from './privacy.js'
import { editorialById, editorialLinks } from './editorial.js'

export const origin = 'https://tamilchordatlas.in'
export const songPath = id => `/songs/${encodeURIComponent(id)}/`
export const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')

export function songDetailsHtml(song) {
  return [['Film or album', song.film], ['Composer', song.composer], ['Key', song.key]]
    .filter(([, value]) => value).map(([label, value]) => `<p>${label}: ${escapeHtml(value)}</p>`).join('')
}

export const llmsText = () => `# Tamil Chord Atlas\n\n> Tamil song chords and lyrics, searchable by title, film, composer, or key.\n\n- [Home](${origin}/): Find Tamil song chord sheets.\n- [Catalog](${origin}/catalog/): Browse public songs.\n- [Sitemap](${origin}/sitemap.xml): Discover public pages.\n`

export function metadata(song, view = 'home') {
  const editorial = editorialById[view]
  const name = song ? song.title : editorial ? editorial.title : view === 'privacy' ? privacyPolicy.title : view === 'catalog' ? 'Browse Tamil Song Chords & Lyrics' : view === 'request' ? 'Request Tamil Song Chords' : 'Tamil Song Chords & Lyrics'
  const title = `${name}${song ? ' Chords & Lyrics' : ''} | Tamil Chord Atlas`
  const description = song
    ? [`Play ${name} with chords and lyrics.`, song.film, song.composer, song.key && `Key of ${song.key}`].filter(Boolean).join(' · ')
    : editorial ? editorial.summary : view === 'privacy' ? privacyPolicy.summary : view === 'request' ? 'Request a Tamil song chord sheet or find it in the Tamil Chord Atlas catalog.' : 'Find Tamil song chords and lyrics by title, film, composer or key. Browse the collection and play along with chord sheets in Tamil and English.'
  const url = origin + (song ? songPath(song.id) : editorial ? editorial.path : view === 'privacy' ? privacyPolicy.path : view === 'catalog' ? '/catalog/' : view === 'request' ? '/request/' : '/')
  const schema = {
    '@context': 'https://schema.org', '@type': song || editorial || ['request', 'privacy'].includes(view) ? 'WebPage' : 'CollectionPage',
    name: title, description, url,
    isPartOf: { '@type': 'WebSite', name: 'Tamil Chord Atlas', url: origin + '/' },
    ...(!song && view === 'privacy' && { dateModified: privacyPolicy.updated }),
    ...(song && { about: { '@type': 'MusicComposition', name: song.title,
      musicalKey: song.key || undefined,
      composer: song.composer ? { '@type': 'Person', name: song.composer } : undefined } }),
  }
  return { title, description, url, schema }
}

export function headHtml(song, view) {
  const { title, description, url, schema } = metadata(song, view)
  return `<title data-seo>${escapeHtml(title)}</title>
    <meta data-seo name="description" content="${escapeHtml(description)}">
    <link data-seo rel="canonical" href="${escapeHtml(url)}">
    <meta data-seo property="og:type" content="website">
    <meta data-seo property="og:title" content="${escapeHtml(title)}">
    <meta data-seo property="og:description" content="${escapeHtml(description)}">
    <meta data-seo property="og:url" content="${escapeHtml(url)}">
    <meta data-seo name="twitter:card" content="summary">
    <script data-seo type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`
}

export function updateHead(song, privateTitle, view) {
  document.head.querySelectorAll('[data-seo]').forEach(node => node.remove())
  document.head.insertAdjacentHTML('beforeend', privateTitle
    ? `<title data-seo>${escapeHtml(privateTitle)} | Tamil Chord Atlas</title><meta data-seo name="robots" content="noindex">`
    : headHtml(song, view))
}

export function publicPageHtml(template, body, song, view) {
  if (!template.includes('<!--seo-->') || !template.includes('<div id="app"></div>')) {
    throw new Error('Missing SEO template markers')
  }
  return template.replace('<!--seo-->', () => headHtml(song, view))
    .replace('<div id="app"></div>', () => `<div id="app"><main class="snapshot">${body}</main><footer class="snapshot"><nav aria-label="Site information">${editorialLinks.map(link => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`).join(' · ')} · <a href="${privacyPolicy.path}">Privacy policy</a></nav></footer></div>`)
}
export function privacyPolicyHtml() {
  return `<h1>${escapeHtml(privacyPolicy.title)}</h1>
    <p>Last updated <time datetime="${privacyPolicy.updated}">${privacyPolicy.updatedLabel}</time></p>
    <p>${escapeHtml(privacyPolicy.intro)}</p>
    ${privacyPolicy.sections.map(section => `<section aria-labelledby="${escapeHtml(section.id)}">
      <h2 id="${escapeHtml(section.id)}">${escapeHtml(section.title)}</h2>
      ${section.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('\n')}
      ${section.links ? `<ul>${section.links.map(link => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`).join('')}</ul>` : ''}
    </section>`).join('\n')}`
}

export function editorialPageHtml(page) {
  return `<h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.summary)}</p>${page.sections.map(section => `<section><h2>${escapeHtml(section.title)}</h2>${section.paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')}${section.links ? `<ul>${section.links.map(link => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`).join('')}</ul>` : ''}</section>`).join('')}<a href="/learn/">All learning guides</a> · <a href="/catalog/">Browse the catalog</a>`
}
