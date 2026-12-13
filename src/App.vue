<script setup>
import { computed, nextTick, onMounted, onUnmounted, shallowRef, watchEffect } from 'vue'
import { songPath, updateHead } from './seo'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import CatalogView from './views/CatalogView.vue'
import SongDetail from './views/SongDetail.vue'
import { subscribeSongs } from './services/songs'
import SubmitSong from './views/SubmitSong.vue'
import MySongs from './views/MySongs.vue'
import EditSong from './views/EditSong.vue'
import LoginPage from './views/LoginPage.vue'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './services/firebase'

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
  return term ? songs.value.filter(song => [song.title, song.film, song.composer, song.key].some(value => value.toLocaleLowerCase().includes(term))) : songs.value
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
    <SiteHeader :user="user" :page="page" :my-songs-active="mySongsActive" :menu-open="menuOpen" :theme="theme" @show-catalog="showCatalog" @toggle-theme="toggleTheme" @toggle-menu="menuOpen = !menuOpen" />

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
    <CatalogView v-else-if="!selectedSong" v-model:query="query" :visible-songs="visibleSongs" :songs="songs" :loading-songs="loadingSongs" :songs-error="songsError" @load-songs="loadSongs" @open-song="openSong" />

    <SongDetail v-else :selected-song="selectedSong" @show-catalog="showCatalog" />
    <SiteFooter @show-catalog="showCatalog" />
  </div>
</template>

<style>
.song-footnote { border-top: 1px solid #dce2d8; margin-top: 2rem; padding-top: 1.5rem; color: #526357; }
.song-footnote h2 { font-size: 1.1rem; }
.song-footnote p { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.7; }
[data-theme='dark'] .song-footnote { border-color: #405044; color: #c0cdbd; }
</style>
