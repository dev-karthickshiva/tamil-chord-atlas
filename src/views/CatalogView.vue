<script setup>
import MusicLoader from '../components/MusicLoader.vue'
import { computed, shallowRef, watch } from 'vue'
import { Search, ArrowUpRight } from '@lucide/vue'
import { songPath } from '../seo'
import { rankSongMatches } from '../songSearch'
const props = defineProps(['songs', 'loading', 'error'])
const emit = defineEmits(['retry'])
const params = new URLSearchParams(location.search)
const query = shallowRef(params.get('q') || '')
const category = shallowRef(['composer', 'film', 'key'].includes(params.get('category')) ? params.get('category') : '')
const value = shallowRef(params.get('value') || '')
const sort = shallowRef(params.get('sort') === 'title' ? 'title' : 'newest')
const count = shallowRef(30)
const options = computed(() => category.value ? [...new Set(props.songs.map(song => song[category.value]).filter(Boolean))].sort((a, b) => a.localeCompare(b)) : [])
const results = computed(() => {
  let list = rankSongMatches(props.songs, query.value)
  if (category.value && value.value) list = list.filter(song => song[category.value] === value.value)
  if (sort.value === 'title') list = [...list].sort((a, b) => a.title.localeCompare(b.title))
  return list
})
watch([query, category, value, sort], () => {
  count.value = 30
  const p = new URLSearchParams()
  if (query.value.trim()) p.set('q', query.value.trim())
  if (category.value) p.set('category', category.value)
  if (category.value && value.value) p.set('value', value.value)
  if (sort.value !== 'newest') p.set('sort', sort.value)
  history.replaceState(null, '', '/catalog/' + (p.size ? `?${p}` : ''))
})
function setCategory(event) { category.value = event.target.value; value.value = '' }
function clear() { query.value = ''; category.value = ''; value.value = ''; sort.value = 'newest' }
</script>
<template>
  <main class="wrap discovery-page">
    <div class="page-heading"><div><p class="section-label">THE COLLECTION</p><h1>Browse all <em>songs.</em></h1><p>Find your next song by title, film, composer or key.</p></div></div>
    <div class="search-bar"><Search :size="19" aria-hidden="true"/><label class="sr-only" for="catalog-search">Search the catalog</label><input id="catalog-search" v-model="query" type="search" placeholder="Search songs, films, composers or keys" /></div>
    <div class="catalog-filters">
      <label>Browse by <select :value="category" @change="setCategory"><option value="">All songs</option><option value="composer">Composer</option><option value="film">Film</option><option value="key">Key</option></select></label>
      <label v-if="category">{{ category === 'key' ? 'Key' : category === 'film' ? 'Film' : 'Composer' }} <select v-model="value"><option value="">All</option><option v-for="option in options" :key="option" :value="option">{{ option }}</option></select></label>
      <label>Sort by <select v-model="sort"><option value="newest">Newest first</option><option value="title">Title A–Z</option></select></label>
      <button v-if="query || category || sort !== 'newest'" class="text-button" @click="clear">Clear filters</button>
    </div>
    <section class="catalog-results" aria-labelledby="results-heading"><div class="list-heading"><div><p class="section-label">THE ATLAS</p><h2 id="results-heading">Songs to play</h2></div><span v-if="!loading && !error" class="result-count">{{ results.length }} {{ results.length === 1 ? 'song' : 'songs' }}</span></div>
      <MusicLoader v-if="loading">Loading the catalog…</MusicLoader>
      <div v-else-if="error" class="empty-state" role="alert"><p>{{ error }}</p><button @click="emit('retry')">Try again</button></div>
      <div v-else-if="results.length" class="song-list"><a v-for="(song, index) in results.slice(0, count)" :key="song.id" :href="songPath(song.id)" class="song-row"><span class="song-art" :class="['sage','clay','sand','blue'][index % 4]"><span>{{ song.title.charAt(0) }}</span></span><span class="song-info"><span class="song-title">{{ song.title }}</span><span class="song-meta">{{ [song.film, song.composer].filter(Boolean).join(' · ') }}</span><span v-if="song.key" class="mobile-tags">KEY OF {{ song.key }}</span></span><span v-if="song.key" class="song-tags"><span>KEY OF {{ song.key }}</span></span><ArrowUpRight class="row-arrow" :size="19" aria-hidden="true"/></a><button v-if="count < results.length" class="load-more" @click="count += 30">Load more songs</button></div>
      <div v-else class="empty-state"><h3>No songs found</h3><p>Try another search or clear your filters.</p><button @click="clear">Clear filters</button></div>
    </section>
  </main>
</template>
