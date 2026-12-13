<script setup>
import SurpriseCard from '../components/SurpriseCard.vue'
import MusicLoader from '../components/MusicLoader.vue'
import { shallowRef, watch, onUnmounted } from 'vue'
import { selectFeaturedSong } from '../featuredSong'
import { ArrowUpRight, Music2, Search } from '@lucide/vue'
import { songPath } from '../seo'
const props = defineProps(['songs', 'loading', 'error'])
defineEmits(['retry'])
const query = shallowRef('')
const featured = shallowRef(null)
let refreshTimer
function refreshFeatured() {
  clearTimeout(refreshTimer)
  let storage
  try { storage = window.localStorage } catch { /* Storage may be unavailable. */ }
  const selection = selectFeaturedSong(props.songs, storage)
  featured.value = selection?.song ?? null
  if (selection) refreshTimer = setTimeout(refreshFeatured, Math.max(0, selection.expiresAt - Date.now()))
}
watch(() => props.songs, refreshFeatured, { immediate: true })
onUnmounted(() => clearTimeout(refreshTimer))
const categories = field => [...new Set(props.songs.map(song => song[field]).filter(Boolean))].slice(0, 6)
const categoryUrl = (category, value) => `/catalog/?${new URLSearchParams({ category, value })}`

</script>
<template>
  <main class="wrap discovery-page home-page">
    <div class="page-heading"><div><p class="section-label">YOUR TAMIL SONGBOOK</p><h1>Find a song. <em>Play it your way.</em></h1><p>Chords and lyrics for the Tamil music you love.</p></div></div>
    <form class="search-bar" action="/catalog/"><Search :size="19" aria-hidden="true"/><label class="sr-only" for="home-search">Search songs</label><input id="home-search" v-model="query" name="q" type="search" placeholder="Search songs, films, composers or keys"/><button class="search-submit" type="submit">Search <ArrowUpRight :size="16" aria-hidden="true"/></button></form>
    <MusicLoader v-if="loading">Loading songs…</MusicLoader>
      <div v-else-if="error" class="empty-state" role="alert"><p>{{ error }}</p><button @click="$emit('retry')">Try again</button></div>
    <template v-else><div class="home-grid"><section v-if="featured" class="featured-card"><p class="section-label">FEATURED SONG</p><span class="featured-symbol" aria-hidden="true">♫</span><h2>{{ featured.title }}</h2><p>{{ [featured.film, featured.composer, featured.key && `Key of ${featured.key}`].filter(Boolean).join(' · ') }}</p><a :href="songPath(featured.id)" class="featured-link">View chords <ArrowUpRight :size="17" aria-hidden="true"/></a></section>
      <section class="recent-section"><div class="list-heading"><div><p class="section-label">FRESH FROM THE ATLAS</p><h2>Recently added</h2></div><a class="back-link" href="/catalog/">View all <ArrowUpRight :size="15" aria-hidden="true"/></a></div><a v-for="song in songs.slice(0, 5)" :key="song.id" :href="songPath(song.id)" class="recent-row"><span><strong>{{ song.title }}</strong><small>{{ [song.film, song.composer].filter(Boolean).join(' · ') }}</small></span><ArrowUpRight :size="18" aria-hidden="true"/></a><p v-if="!songs.length">The collection is waiting for its first song.</p></section></div>
      <section class="browse-section"><div><p class="section-label">FIND YOUR WAY IN</p><h2>Browse the collection</h2></div><div class="browse-groups"><div v-for="field in ['composer', 'film']" :key="field"><h3>By {{ field }}</h3><div class="category-links"><a v-for="item in categories(field)" :key="item" :href="categoryUrl(field, item)">{{ item }} <ArrowUpRight :size="14" aria-hidden="true"/></a><a href="/catalog/">Explore all →</a></div></div></div></section>
      <SurpriseCard :songs="songs" />
      <section class="contribute-note" aria-labelledby="contribute-heading"><div class="contribute-icon"><Music2 :size="28" aria-hidden="true" /></div><div class="contribute-copy"><p class="section-label">SHARE THE MUSIC</p><h2 id="contribute-heading">Know a song by heart?</h2><p>Add its chords and lyrics to the atlas.</p></div><a href="/#submit">Submit a song <ArrowUpRight :size="16" aria-hidden="true"/></a></section></template>
  </main>
</template>
