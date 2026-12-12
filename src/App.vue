<script setup>
import { computed, nextTick, onMounted, onUnmounted, shallowRef, watchEffect } from 'vue'
import { songPath, updateHead } from './seo'
import ChordSheet from './ChordSheet.vue'
import { subscribeSongs } from './songs'
import SubmitSong from './SubmitSong.vue'
import MySongs from './MySongs.vue'
import EditSong from './EditSong.vue'
import LoginPage from './LoginPage.vue'
import AccountMenu from './AccountMenu.vue'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import { ArrowLeft, ArrowUp, ArrowUpRight, Menu, Moon, Music2, Search, Sun, X } from '@lucide/vue'

const query = shallowRef('')
const path = shallowRef(window.location.pathname)
const selectedSong = computed(() => songs.value.find(song => songPath(song.id) === path.value.replace(/\/?$/, '/')))
const menuOpen = shallowRef(false)
const user = shallowRef(null)
const checkingAuth = shallowRef(true)
const editDirty = shallowRef(false)
const notice = shallowRef('')
let acceptedHash = window.location.hash
function beforeUnload(event) {
  if (!editDirty.value) return
  event.preventDefault()
  event.returnValue = ''
}
function songSaved() {
  editDirty.value = false
  notice.value = 'Song updated. Your changes are now in the catalog.'
  window.location.hash = '#my-songs'
}
let unsubscribeAuth
const theme = shallowRef(document.documentElement.dataset.theme || 'light')
function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  try { localStorage.setItem('theme', theme.value) } catch { /* Storage may be unavailable. */ }
}
const pageFromHash = () => {
  const hash = window.location.hash
  return ['#submit', '#login', '#my-songs'].includes(hash) || /^#edit\/[^/]+$/.test(hash) ? hash.slice(1) : 'catalog'
}
const page = shallowRef(pageFromHash())
const mySongsActive = computed(() => page.value === 'my-songs' || page.value.startsWith('edit/'))
async function syncPage() {
  const nextPage = pageFromHash()
  if (nextPage !== page.value && editDirty.value && !window.confirm('Discard your unsaved changes?')) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search + acceptedHash)
    return
  }
  path.value = window.location.pathname
  acceptedHash = window.location.hash
  if (nextPage !== page.value) {
    editDirty.value = false
    if (nextPage !== 'my-songs') notice.value = ''
    menuOpen.value = false
    page.value = nextPage
    await nextTick()
    if (nextPage !== 'catalog') window.scrollTo({ top: 0, behavior: 'instant' })
    else document.getElementById(window.location.hash.slice(1) || 'top')?.scrollIntoView()
  }
}
onMounted(() => {
  window.addEventListener('popstate', syncPage)
  window.addEventListener('hashchange', syncPage)
  window.addEventListener('beforeunload', beforeUnload)
  unsubscribeAuth = onAuthStateChanged(auth, currentUser => {
    if (user.value?.uid !== currentUser?.uid) editDirty.value = false
    user.value = currentUser
    checkingAuth.value = false
  })
})
onUnmounted(() => {
  window.removeEventListener('popstate', syncPage)
  window.removeEventListener('hashchange', syncPage)
  window.removeEventListener('beforeunload', beforeUnload)
  unsubscribeAuth?.()
})
const songs = shallowRef([])
const loadingSongs = shallowRef(true)
const songsError = shallowRef('')
let unsubscribeSongs
function loadSongs() {
  unsubscribeSongs?.()
  loadingSongs.value = true
  songsError.value = ''
  unsubscribeSongs = subscribeSongs(records => {
    songs.value = records.map((song, index) => ({ ...song,
      color: ['sage', 'clay', 'sand', 'blue'][index % 4],
      number: String(index + 1).padStart(2, '0'),
    }))
    loadingSongs.value = false
  }, () => {
    songsError.value = 'Unable to load songs. Check your connection and try again.'
    loadingSongs.value = false
  })
}
onMounted(loadSongs)
onUnmounted(() => unsubscribeSongs?.())
const visibleSongs = computed(() => {
  const term = query.value.trim().toLocaleLowerCase()
  return term ? songs.value.filter(song => [song.title, song.tamilTitle, song.film, song.composer, song.key].some(value => value.toLocaleLowerCase().includes(term))) : songs.value
})
const privateTitles = { login: 'Login', submit: 'Submit a song', 'my-songs': 'My songs' }
watchEffect(() => {
  if (page.value !== 'catalog') updateHead(null, privateTitles[page.value] || 'Edit song')
  else if (path.value === '/' || selectedSong.value) updateHead(selectedSong.value)
  else if (!loadingSongs.value && !songsError.value) updateHead(null, 'Song not found')
})
function openSong(song) {
  path.value = songPath(song.id)
  window.history.pushState(null, '', path.value)
  acceptedHash = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function showCatalog() { menuOpen.value = false }
</script>

<template>
  <div class="app-shell" id="top">
    <header class="site-header">
      <div class="header-inner wrap">
        <a class="brand" href="/#top" @click="showCatalog" aria-label="Tamil Chords Atlas home"><span class="brand-mark">த<span>✦</span></span><span class="brand-text">TAMIL CHORDS<strong>ATLAS</strong></span></a>
        <nav id="navigation" :class="{ open: menuOpen }" aria-label="Main navigation">
          <a href="/#top" @click="showCatalog">Home</a>
          <a href="/#catalog" :class="{ active: page === 'catalog' }" :aria-current="page === 'catalog' ? 'page' : undefined" @click="showCatalog">Catalog</a>
          <a v-if="user" href="/#my-songs" :class="{ active: mySongsActive }" :aria-current="page === 'my-songs' ? 'page' : undefined" @click="showCatalog">My songs</a>
          <a href="/#submit" :class="{ active: page === 'submit' }" :aria-current="page === 'submit' ? 'page' : undefined" @click="showCatalog">Submit a song</a>
          <a v-if="!user" href="/#login" :class="{ active: page === 'login' }" :aria-current="page === 'login' ? 'page' : undefined" @click="showCatalog">Login</a>
        </nav>
        <div class="header-controls">
          <button class="theme-toggle" type="button" :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'" :title="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'" @click="toggleTheme"><Sun v-if="theme === 'dark'" :size="19" aria-hidden="true" /><Moon v-else :size="19" aria-hidden="true" /></button>
          <AccountMenu v-if="user" :user="user" />
          <button class="menu-toggle" type="button" :aria-expanded="menuOpen" aria-controls="navigation" :aria-label="menuOpen ? 'Close menu' : 'Open menu'" @click="menuOpen = !menuOpen"><X v-if="menuOpen" :size="20" aria-hidden="true" /><Menu v-else :size="20" aria-hidden="true" /></button>
        </div>
      </div>
    </header>

    <SubmitSong v-if="page === 'submit'" />
    <MySongs v-else-if="page === 'my-songs'" :user="user" :checking="checkingAuth" :notice="notice" />
    <EditSong v-else-if="page.startsWith('edit/')" :key="`${page}-${user?.uid || ''}`" :song-id="page.slice(5)" :user="user" :checking="checkingAuth" @dirty="editDirty = $event" @saved="songSaved" />
    <LoginPage v-else-if="page === 'login'" />
    <main v-else-if="path !== '/' && !selectedSong" class="wrap detail-page">
      <p v-if="loadingSongs" role="status">Loading song…</p>
      <div v-else-if="songsError" role="alert">{{ songsError }} <button @click="loadSongs">Try again</button></div>
      <h1 v-else>Song not found</h1>
      <a href="/#catalog" class="back-link">Back to the catalog</a>
    </main>
    <main v-else-if="!selectedSong"  class="wrap main-content" id="catalog">
      <div class="page-heading"><div><h1>Find a song. <em>Play it your way.</em></h1><p>A growing collection of Tamil songs, chords, and lyrics for the music you love.</p></div></div>
      <div class="search-bar"><Search class="search-icon" :size="18" aria-hidden="true" /><label class="sr-only" for="song-search">Search songs</label><input id="song-search" v-model="query" type="search" placeholder="Search by song, film, composer or key..." /><span class="search-hint">SEARCH THE ATLAS</span></div>
      <div class="content-layout">
        <section class="song-section" aria-labelledby="songs-heading"><div class="list-heading"><div><p class="section-label">THE COLLECTION <span>✳</span></p><h2 id="songs-heading">Songs to play <span>{{ visibleSongs.length.toString().padStart(2, '0') }}</span></h2></div><span class="list-order">NEWEST FIRST</span></div>
          <div v-if="loadingSongs" class="empty-state" role="status">Loading songs…</div>
          <div v-else-if="songsError" class="empty-state" role="alert"><p>{{ songsError }}</p><button @click="loadSongs">Try again</button></div>
          <div v-else-if="visibleSongs.length" class="song-list"><a v-for="song in visibleSongs" :href="songPath(song.id)" :key="song.id" class="song-row" @click.exact.left.prevent="openSong(song)"><span class="song-art" :class="song.color"><span>{{ (song.tamilTitle || song.title).charAt(0) }}</span><small>{{ song.number }} / TCA</small></span><span class="song-info"><span class="song-title">{{ song.title }} <span>{{ song.tamilTitle }}</span></span><span class="song-meta">{{ [song.film, song.composer].filter(Boolean).join(' · ') }}</span><span v-if="song.key" class="mobile-tags">KEY OF {{ song.key }}</span></span><span v-if="song.key" class="song-tags"><span>KEY OF {{ song.key }}</span></span><ArrowUpRight class="row-arrow" :size="19" aria-hidden="true" /></a></div>
          <div v-else class="empty-state"><Music2 :size="30" aria-hidden="true" /><h3>{{ songs.length ? 'No songs found' : 'The atlas starts with you' }}</h3><p>{{ songs.length ? 'Try a different song title, composer, or key.' : 'No songs have been submitted yet. Share the first one.' }}</p><button v-if="query" @click="query = ''">Clear search</button><a v-else href="/#submit">Submit a song</a></div>
        </section>
        <aside class="sidebar"><div class="sidebar-card"><Music2 class="sidebar-icon" :size="32" aria-hidden="true" /><p class="section-label">A NOTE FROM US</p><h3>Every song has<br /><em>a story.</em></h3><p>And every chord brings us a little closer to it. This is a space to find, play, and share the Tamil music that stays with us.</p></div><div class="sidebar-note"><span>✳</span><p class="section-label">SHARE THE MUSIC</p><h3>Know a song<br />by heart?</h3><p>Put together a chord sheet with lyrics and chords in one file.</p><a class="back-link" href="/#submit">Submit a song <ArrowUpRight :size="14" aria-hidden="true" /></a></div></aside>
      </div>
    </main>

    <main v-else class="wrap detail-page"><a href="/#catalog" class="back-link" @click="showCatalog"><ArrowLeft :size="15" aria-hidden="true" /> Back to the catalog</a><div class="detail-layout"><article class="chord-sheet"><p class="section-label">SONG SHEET <span>✳</span></p><h1>{{ selectedSong.title }}</h1><p class="detail-tamil">{{ selectedSong.tamilTitle }}</p><p class="detail-meta">{{ [selectedSong.film, selectedSong.composer].filter(Boolean).join(' · ') }}</p><div v-if="selectedSong.key" class="detail-tags"><span>KEY OF {{ selectedSong.key }}</span></div><div class="sheet-divider"></div><p class="section-label">CHORDS & LYRICS <span>✳</span></p><ChordSheet :key="selectedSong.id" :content="selectedSong.content" controls /></article><aside class="detail-aside"><span>✳</span><h3>Make it your own.</h3><p>Take your time, find your rhythm, and play along.</p></aside></div></main>
    <footer><div class="wrap footer-inner"><a class="brand" href="/#top" @click="showCatalog"><span class="brand-mark">த<span>✦</span></span><span class="brand-text">TAMIL CHORDS<strong>ATLAS</strong></span></a><p>For the love of Tamil music. <span>✳</span></p><a href="#top">BACK TO TOP <ArrowUp :size="14" aria-hidden="true" /></a></div></footer>
  </div>
</template>
