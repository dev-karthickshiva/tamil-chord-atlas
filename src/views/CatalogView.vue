<script setup>
import { ArrowUpRight, Music2, Search } from '@lucide/vue'
import { songPath } from '../seo'
defineProps(['query', 'visibleSongs', 'songs', 'loadingSongs', 'songsError'])
defineEmits(['update:query', 'openSong', 'loadSongs'])
</script>
<template>
    <main   class="wrap main-content" id="catalog">
      <div class="page-heading"><div><h1>Find a song. <em>Play it your way.</em></h1><p>A growing collection of Tamil songs, chords, and lyrics for the music you love.</p></div></div>
      <div class="search-bar"><Search class="search-icon" :size="18" aria-hidden="true" /><label class="sr-only" for="song-search">Search songs</label><input id="song-search" :value="query" @input="$emit('update:query', $event.target.value)" type="search" placeholder="Search by song, film, composer or key..." /><span class="search-hint">SEARCH THE ATLAS</span></div>
      <div class="content-layout">
        <section class="song-section" aria-labelledby="songs-heading"><div class="list-heading"><div><p class="section-label">THE COLLECTION <span>✳</span></p><h2 id="songs-heading">Songs to play <span>{{ visibleSongs.length.toString().padStart(2, '0') }}</span></h2></div><span class="list-order">NEWEST FIRST</span></div>
          <div v-if="loadingSongs" class="empty-state" role="status">Loading songs…</div>
          <div v-else-if="songsError" class="empty-state" role="alert"><p>{{ songsError }}</p><button @click="$emit('loadSongs')">Try again</button></div>
          <div v-else-if="visibleSongs.length" class="song-list"><a v-for="song in visibleSongs" :href="songPath(song.id)" :key="song.id" class="song-row" @click.exact.left.prevent="$emit('openSong', song)"><span class="song-art" :class="song.color"><span>{{ song.title.charAt(0) }}</span><small>{{ song.number }} / TCA</small></span><span class="song-info"><span class="song-title">{{ song.title }}</span><span class="song-meta">{{ [song.film, song.composer].filter(Boolean).join(' · ') }}</span><span v-if="song.key" class="mobile-tags">KEY OF {{ song.key }}</span></span><span v-if="song.key" class="song-tags"><span>KEY OF {{ song.key }}</span></span><ArrowUpRight class="row-arrow" :size="19" aria-hidden="true" /></a></div>
          <div v-else class="empty-state"><Music2 :size="30" aria-hidden="true" /><h3>{{ songs.length ? 'No songs found' : 'The atlas starts with you' }}</h3><p>{{ songs.length ? 'Try a different song title, composer, or key.' : 'No songs have been submitted yet. Share the first one.' }}</p><button v-if="query" @click="$emit('update:query', '')">Clear search</button><a v-else href="/#submit">Submit a song</a></div>
        </section>
        <aside class="sidebar"><div class="sidebar-card"><Music2 class="sidebar-icon" :size="32" aria-hidden="true" /><p class="section-label">A NOTE FROM US</p><h3>Every song has<br /><em>a story.</em></h3><p>And every chord brings us a little closer to it. This is a space to find, play, and share the Tamil music that stays with us.</p></div><div class="sidebar-note"><span>✳</span><p class="section-label">SHARE THE MUSIC</p><h3>Know a song<br />by heart?</h3><p>Put together a chord sheet with lyrics and chords in one file.</p><a class="back-link" href="/#submit">Submit a song <ArrowUpRight :size="14" aria-hidden="true" /></a></div></aside>
      </div>
    </main>
</template>
