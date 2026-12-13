<script setup>
import ChordSheet from '../components/ChordSheet.vue'
import { ArrowLeft } from '@lucide/vue'
defineProps(['selectedSong'])
defineEmits(['showCatalog'])
</script>
<template>
    <main class="wrap detail-page"><a href="/#catalog" class="back-link" @click="$emit('showCatalog')"><ArrowLeft :size="15" aria-hidden="true" /> Back to the catalog</a><div class="detail-layout"><article class="chord-sheet"><p class="section-label">SONG SHEET <span>✳</span></p><h1>{{ selectedSong.title }}</h1><p class="detail-meta">{{ [selectedSong.film, selectedSong.composer].filter(Boolean).join(' · ') }}</p><div v-if="selectedSong.key" class="detail-tags"><span>KEY OF {{ selectedSong.key }}</span></div><div class="sheet-divider"></div><p class="section-label">CHORDS & LYRICS <span>✳</span></p><ChordSheet :key="selectedSong.id" :content="selectedSong.content" controls /><section v-if="selectedSong.footnote?.trim()" class="song-footnote"><h2>Footnote</h2><p>{{ selectedSong.footnote }}</p></section></article><aside class="detail-aside"><span>✳</span><h3>Make it your own.</h3><p>Take your time, find your rhythm, and play along.</p></aside></div></main>
</template>
