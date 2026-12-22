import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { publicPageHtml, headHtml, metadata, origin, songPath, songDetailsHtml, llmsText } from '../src/seo.js'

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
  assert.ok(page.includes(`<div id="app"><main class="snapshot">${body}</main></div>`))
  assert.ok(page.includes(headHtml(null, 'catalog')))
})

test('request page has distinct public metadata', () => {
  const page = metadata(null, 'request')
  assert.equal(page.url, origin + '/request/')
  assert.equal(page.schema.url, page.url)
  assert.equal(page.schema['@type'], 'WebPage')
  assert.match(page.title, /Request Tamil Song Chords/)
})

test('public metadata consistently uses the product name', () => {
  for (const [song, view] of [[null, 'home'], [null, 'catalog'], [{ id: 'abc', title: 'Song' }, undefined]]) {
    const page = metadata(song, view)
    assert.match(page.title, /\| Tamil Chord Atlas$/)
    assert.equal(page.schema.name, page.title)
    assert.match(headHtml(song, view), /Tamil Chord Atlas/)
    assert.doesNotMatch(headHtml(song, view), /Tamil Chords Atlas/)
  }
})
