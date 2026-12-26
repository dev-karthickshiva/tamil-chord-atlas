import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { publicPageHtml, headHtml, metadata, origin, songPath, songDetailsHtml, llmsText, privacyPolicyHtml, editorialPageHtml, escapeHtml } from '../src/seo.js'
import { privacyPolicy } from '../src/privacy.js'
import { editorialPages, guides } from '../src/editorial.js'

test('public discovery text uses labeled, escaped public facts', () => {
  const details = songDetailsHtml({ film: '<Film>', composer: 'Composer', key: 'Am', submittedBy: 'private-id' })
  assert.match(details, /Film or album: &lt;Film&gt;/)
  assert.match(details, /Composer: Composer/)
  assert.match(details, /Key: Am/)
  assert.doesNotMatch(details, /private-id/)
  assert.equal(songDetailsHtml({}), '')
  assert.match(llmsText(), /https:\/\/tamilchordatlas\.in\/catalog\//)
  assert.match(llmsText(), /https:\/\/tamilchordatlas\.in\/sitemap\.xml/)
  assert.equal(metadata().schema.isPartOf.url, origin + '/')
})

test('catalog and song use distinct canonical URLs and matching schema', () => {
  assert.equal(origin, 'https://tamilchordatlas.in')
  const song = { id: 'a b', title: 'Song', tamilTitle: 'தமிழ்', film: 'Film', key: 'C' }
  assert.equal(metadata().url, origin + '/')
  assert.equal(songPath(song.id), '/songs/a%20b/')
  const page = metadata(song)
  assert.equal(page.schema.url, origin + songPath(song.id))
  assert.doesNotMatch(page.title, /தமிழ்/)
  assert.equal(page.schema.about.alternateName, undefined)
  assert.match(page.description, /Film/)
  assert.equal(page.schema.about.musicalKey, 'C')
})

test('untrusted song fields stay inside text and JSON and omit author identity', () => {
  const title = '"><\/script><img src=x>'
  const head = headHtml({ id: 'abc', title, submittedBy: 'private-id' })
  assert.doesNotMatch(head, /<img|private-id/)
  assert.equal(JSON.parse(head.match(/application\/ld\+json">(.*?)<\/script>/s)[1]).about.name, title)
})

test('home and catalog have distinct public metadata', () => {
  const home = metadata()
  const catalog = metadata(null, 'catalog')
  assert.equal(catalog.url, origin + '/catalog/')
  assert.equal(catalog.schema.url, catalog.url)
  assert.notEqual(catalog.title, home.title)
  assert.match(headHtml(null, 'catalog'), /href="https:\/\/tamilchordatlas\.in\/catalog\/"/)
})

test('startup status stays separate from crawlable public content', () => {
  const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const body = '<h1>Browse all songs</h1><a href="/songs/abc/">Song</a>'
  const page = publicPageHtml(template, body, null, 'catalog')
  assert.match(page, /id="startup"[^>]+role="status"[^>]+data-nosnippet/)
  assert.ok(page.includes(`<div id="app"><main class="snapshot">${body}</main>`))
  assert.match(page, /<footer class="snapshot">.*<a href="\/privacy\/">Privacy policy<\/a>.*<\/footer>/s)
  assert.ok(page.includes(headHtml(null, 'catalog')))
})

test('public pages retain verification and authorized seller without requesting ads before eligibility', () => {
  const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const publisher = template.match(/name="google-adsense-account" content="ca-(pub-\d+)"/)[1]
  assert.equal(readFileSync(new URL('../public/ads.txt', import.meta.url), 'utf8').trim(),
    `google.com, ${publisher}, DIRECT, f08c47fec0942fa0`)
  for (const [song, view] of [[null, undefined], [null, 'catalog'], [null, 'request'], [null, 'privacy'], [{ id: 'abc', title: 'Song' }, undefined]]) {
    const page = publicPageHtml(template, '<h1>Public content</h1>', song, view)
    const head = page.split('</head>')[0]
    assert.equal((head.match(/pagead\/js\/adsbygoogle\.js/g) || []).length, 0)
    assert.ok(head.includes(`<meta name="google-adsense-account" content="ca-${publisher}">`))
    assert.ok(page.includes('<h1>Public content</h1>'))
    assert.ok(page.includes(headHtml(song, view)))
  }
})

test('request page has distinct public metadata', () => {
  const page = metadata(null, 'request')
  assert.equal(page.url, origin + '/request/')
  assert.equal(page.schema.url, page.url)
  assert.equal(page.schema['@type'], 'WebPage')
  assert.match(page.title, /Request Tamil Song Chords/)
})

test('privacy page publishes the shared policy with its own canonical URL and WebPage schema', () => {
  const page = metadata(null, 'privacy')
  assert.equal(page.title, 'Privacy Policy | Tamil Chord Atlas')
  assert.equal(page.description, privacyPolicy.summary)
  assert.equal(page.url, origin + privacyPolicy.path)
  assert.equal(page.schema['@type'], 'WebPage')
  assert.equal(page.schema.url, page.url)
  assert.equal(page.schema.dateModified, privacyPolicy.updated)
  assert.equal(page.schema.about, undefined)
  const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const html = publicPageHtml(template, privacyPolicyHtml(), null, 'privacy')
  assert.match(html, /<h1>Privacy Policy<\/h1>/)
  assert.match(html, /<link data-seo rel="canonical" href="https:\/\/tamilchordatlas.in\/privacy\/">/)
  assert.doesNotMatch(html, /name="robots" content="noindex"/)
  for (const section of privacyPolicy.sections) {
    assert.ok(html.includes(`<h2 id="${section.id}">${escapeHtml(section.title)}</h2>`))
    for (const paragraph of section.paragraphs) assert.ok(html.includes(escapeHtml(paragraph)))
    for (const link of section.links || []) assert.ok(html.includes(`href="${escapeHtml(link.href)}"`))
  }
})

test('public metadata consistently uses the product name', () => {
  for (const [song, view] of [[null, 'home'], [null, 'catalog'], [null, 'privacy'], [{ id: 'abc', title: 'Song' }, undefined]]) {
    const page = metadata(song, view)
    assert.match(page.title, /\| Tamil Chord Atlas$/)
    assert.equal(page.schema.name, page.title)
    assert.match(headHtml(song, view), /Tamil Chord Atlas/)
    assert.doesNotMatch(headHtml(song, view), /Tamil Chords Atlas/)
  }
})

test('all editorial pages have unique crawlable metadata, content and navigation', () => {
  const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.equal(new Set(editorialPages.map(p => p.path)).size, editorialPages.length)
  assert.equal(guides.length, 5)
  for (const article of editorialPages) {
    const page = metadata(null, article.id)
    assert.equal(page.url, origin + article.path)
    assert.equal(page.title, article.title + ' | Tamil Chord Atlas')
    const html = publicPageHtml(template, editorialPageHtml(article), null, article.id)
    assert.ok(html.includes('<h1>' + escapeHtml(article.title) + '</h1>'))
    assert.ok(html.includes('href="/learn/"'))
    assert.doesNotMatch(html, /name="robots" content="noindex"/)
    assert.doesNotMatch(html, /pagead\/js\/adsbygoogle\.js/)
  }
})
