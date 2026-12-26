<script setup>
import MusicLoader from './components/MusicLoader.vue'
import { computed, nextTick, onMounted, onUnmounted, shallowRef, watch, watchEffect } from 'vue'
import { songPath, updateHead } from './seo'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import CatalogView from './views/CatalogView.vue'
import HomeView from './views/HomeView.vue'
import SongDetail from './views/SongDetail.vue'
import { loadPublicSong, subscribeSongs } from './services/songs'
import { usePwa } from './composables/usePwa'
import SubmitSong from './views/SubmitSong.vue'
import MySongs from './views/MySongs.vue'
import EditSong from './views/EditSong.vue'
import LoginPage from './views/LoginPage.vue'
import RequestZone from './views/RequestZone.vue'
import PrivacyPolicy from './views/PrivacyPolicy.vue'
import { privacyPolicy } from './privacy.js'
import EditorialPage from './views/EditorialPage.vue'
import { editorialByPath, editorialById } from './editorial.js'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './services/firebase'

const path = shallowRef(window.location.pathname)
const selectedSong = shallowRef(null)
const menuOpen = shallowRef(false)
const user = shallowRef(null)
const checkingAuth = shallowRef(true)
const editDirty = shallowRef(false)
const { updateReady, offline, applyUpdate } = usePwa()
const editorOpen = computed(() => page.value === 'submit' || page.value.startsWith('edit/'))
const notice = shallowRef('')
let acceptedHash = window.location.hash
function beforeUnload(event) {
  if (!editDirty.value) return
  event.preventDefault()
  event.returnValue = ''
}
function songSaved(songId) {
  editDirty.value = false
  window.location.assign(songPath(songId))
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
  const publicPath = window.location.pathname.replace(/\/?$/, '/')
  return ['#submit', '#login', '#my-songs', '#requests-admin'].includes(hash) || /^#edit\/[^/]+$/.test(hash) ? hash.slice(1) : (publicPath === '/catalog/' ? 'catalog' : publicPath === '/request/' ? 'request' : publicPath === privacyPolicy.path ? 'privacy' : editorialByPath[publicPath]?.id || 'home')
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
const cachedCatalog = shallowRef(false)
let unsubscribeSongs
async function loadSongs() {
  unsubscribeSongs?.()
  loadingSongs.value = true
  songsError.value = ''
  let receivedLive = false
  try {
    const response = await fetch('/catalog-index.json')
    if (!response.ok) throw new Error('Catalog unavailable')
    cachedCatalog.value = true
    songs.value = await response.json()
  } catch { /* The live catalog can still load. */ }
  unsubscribeSongs = subscribeSongs((items, fromCache) => {
    if (fromCache && !receivedLive) return
    receivedLive = !fromCache || receivedLive
    songs.value = items
    cachedCatalog.value = fromCache
    loadingSongs.value = false
  }, () => {
    if (!songs.value.length) songsError.value = 'Unable to load the catalog. Check your connection and try again.'
    loadingSongs.value = false
  })
  if (songs.value.length || !navigator.onLine) loadingSongs.value = false
}
onMounted(loadSongs)
onUnmounted(() => unsubscribeSongs?.())
const loadingDetail = shallowRef(false)
const detailError = shallowRef('')
const cachedDetail = shallowRef(false)
let detailRequest = 0
watch(path, async current => {
  const request = ++detailRequest
  selectedSong.value = null
  cachedDetail.value = false
  const match = current.match(/^\/songs\/([^/]+)\/?$/)
  if (!match) return
  loadingDetail.value = true
  detailError.value = ''
  try {
    const result = await loadPublicSong(decodeURIComponent(match[1]))
    if (request === detailRequest) { selectedSong.value = result.song; cachedDetail.value = result.cached }
  } catch { if (request === detailRequest) detailError.value = 'Unable to load this song. Check your connection and try again.' }
  finally { if (request === detailRequest) loadingDetail.value = false }
}, { immediate: true })
const privateTitles = { login: 'Login', submit: 'Submit a song', 'my-songs': 'My songs', 'requests-admin': 'Song requests' }
watchEffect(() => {
  if (page.value === 'request' || page.value === 'privacy' || editorialById[page.value]) updateHead(null, null, page.value)
  else if (!['catalog', 'home'].includes(page.value)) updateHead(null, privateTitles[page.value] || 'Edit song')
  else if (selectedSong.value) updateHead(selectedSong.value)
  else if (path.value === '/') updateHead()
  else if (path.value.replace(/\/?$/, '/') === '/catalog/') updateHead(null, null, 'catalog')
  else if (!loadingDetail.value && !detailError.value) updateHead(null, 'Song not found')
})
function showCatalog() { menuOpen.value = false }
</script>

<template>
  <div class="app-shell" id="top">
    <SiteHeader :user="user" :page="page" :my-songs-active="mySongsActive" :menu-open="menuOpen" :theme="theme" @show-catalog="showCatalog" @toggle-theme="toggleTheme" @toggle-menu="menuOpen = !menuOpen" />

    <div v-if="offline || cachedCatalog || cachedDetail || updateReady" class="pwa-notice" role="status">
      <p v-if="offline">You are offline. Account actions and saving songs require a connection.</p>
      <p v-if="cachedDetail">Showing a saved copy of this song; it may be out of date.</p>
      <p v-else-if="cachedCatalog || (offline && songs.length)">Showing a saved catalog; it may be out of date.</p>
      <p v-if="updateReady">An update is ready. <span v-if="editorOpen">Finish your changes before updating.</span><button v-else type="button" @click="applyUpdate">Update now</button></p>
    </div>

    <SubmitSong v-if="page === 'submit'" :key="user?.uid" :user="user" :checking="checkingAuth" @dirty="editDirty = $event" />
    <MySongs v-else-if="page === 'my-songs'" :user="user" :checking="checkingAuth" :notice="notice" />
    <EditSong v-else-if="page.startsWith('edit/')" :key="`${page}-${user?.uid || ''}`" :song-id="page.slice(5)" :user="user" :checking="checkingAuth" @dirty="editDirty = $event" @saved="songSaved" />
    <LoginPage v-else-if="page === 'login'" />
    <PrivacyPolicy v-else-if="page === 'privacy'" />
    <EditorialPage v-else-if="editorialById[page]" :page="editorialById[page]" />
    <RequestZone v-else-if="page === 'request' || page === 'requests-admin'" :key="`${page}-${user?.uid || ''}-${checkingAuth}`" :admin="page === 'requests-admin'" :user="user" :songs="songs" :loading="loadingSongs" :error="songsError" />
    <main v-else-if="!selectedSong && !['/', '/catalog', '/catalog/'].includes(path)" class="wrap detail-page">
      <MusicLoader v-if="loadingDetail">Loading song…</MusicLoader>
      <div v-else-if="detailError" role="alert">{{ detailError }} <a :href="path">Try again</a></div>
      <h1 v-else>Song not found</h1>
      <a href="/catalog/" class="back-link">Back to the catalog</a>
    </main>
    <CatalogView v-else-if="!selectedSong && page === 'catalog'" :songs="songs" :loading="loadingSongs" :error="songsError" @retry="loadSongs" />
    <HomeView v-else-if="!selectedSong" :songs="songs" :loading="loadingSongs" :error="songsError" @retry="loadSongs" />

    <SongDetail v-else :selected-song="selectedSong" :user="user" :songs="songs" :loading="loadingSongs" :error="songsError" @show-catalog="showCatalog" />
    <SiteFooter @show-catalog="showCatalog" />
  </div>
</template>

<style>
.pwa-notice { padding: 12px max(6%, calc((100% - 1200px) / 2)); background: #e7ecdf; color: #26362b; font-size: 14px; }
.pwa-notice p { margin: 4px 0; }
.pwa-notice button { margin-left: 8px; padding: 5px 10px; cursor: pointer; }
[data-theme='dark'] .pwa-notice { background: #304337; color: #e5e9de; }
.song-footnote { border-top: 1px solid #dce2d8; margin-top: 2rem; padding-top: 1.5rem; color: #526357; }
.song-footnote h2 { font-size: 1.1rem; }
.song-footnote p { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.7; }
[data-theme='dark'] .song-footnote { border-color: #405044; color: #c0cdbd; }
</style>
