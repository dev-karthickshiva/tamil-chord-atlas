<script setup>
import SurpriseCard from '../components/SurpriseCard.vue'
import ChordSheet from '../components/ChordSheet.vue'
import { ArrowLeft, Music2, Sparkles } from '@lucide/vue'
defineProps(['selectedSong', 'user', 'songs', 'loading', 'error'])
defineEmits(['showCatalog'])
</script>
<template>
    <main class="wrap detail-page"><a href="/catalog/" class="back-link" @click="$emit('showCatalog')"><ArrowLeft :size="15" aria-hidden="true" /> Back to the catalog</a><div class="detail-layout"><article class="chord-sheet"><div class="detail-heading"><div><p class="section-label">SONG SHEET <Sparkles :size="12" aria-hidden="true" /></p><h1>{{ selectedSong.title }}</h1></div><a v-if="user?.uid && user.uid === selectedSong.submittedBy" class="detail-edit" :href="`#edit/${selectedSong.id}`" :aria-label="`Edit ${selectedSong.title}`">Edit song</a></div><p class="detail-meta">{{ [selectedSong.film, selectedSong.composer].filter(Boolean).join(' · ') }}</p><div v-if="selectedSong.key" class="detail-tags"><span>KEY OF {{ selectedSong.key }}</span></div><div class="sheet-divider"></div><p class="section-label">CHORDS & LYRICS <Sparkles :size="12" aria-hidden="true" /></p><ChordSheet :key="selectedSong.id" :content="selectedSong.content" controls /><section v-if="selectedSong.footnote?.trim()" class="song-footnote"><h2>Footnote</h2><p>{{ selectedSong.footnote }}</p></section></article><div class="detail-sidebar"><aside class="detail-aside"><Music2 :size="26" aria-hidden="true" /><h3>Make it your own.</h3><p>Take your time, find your rhythm, and play along.</p></aside><SurpriseCard class="detail-surprise" :songs="songs" :exclude-id="selectedSong.id" :loading="loading" :error="error" /></div></div></main>
</template>

<style scoped>
.detail-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.detail-heading > div { min-width: 0; }
.detail-heading h1 { overflow-wrap: anywhere; }
.detail-edit { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 12px 18px; background: #304e3c; color: #fff; font-size: 13px; font-weight: 700; white-space: nowrap; }
.detail-edit:hover { background: #42644e; }
:global([data-theme='dark']) .detail-edit { background: #d2ddce; color: #19271e; }
:global([data-theme='dark']) .detail-edit:hover { background: #edf3e9; }
</style>
