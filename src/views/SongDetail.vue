<script setup>
import SurpriseCard from '../components/SurpriseCard.vue'
import ChordSheet from '../components/ChordSheet.vue'
import { ArrowLeft, Sparkles } from '@lucide/vue'
import { useSongDeletion } from '../composables/useSongDeletion'

defineProps(['selectedSong', 'user', 'songs', 'loading', 'error'])
defineEmits(['showCatalog'])
const { deleting, deleteError, removeSong } = useSongDeletion()

async function deleteCurrentSong(song) {
  if (await removeSong(song)) window.location.replace('/#my-songs')
}
</script>
<template>
    <main class="wrap detail-page"><a href="/catalog/" class="back-link" @click="$emit('showCatalog')"><ArrowLeft :size="15" aria-hidden="true" /> Back to the catalog</a><div class="detail-layout"><article class="chord-sheet"><div class="detail-heading"><div><p class="section-label">SONG SHEET <Sparkles :size="12" aria-hidden="true" /></p><h1>{{ selectedSong.title }}</h1></div>
      <div v-if="user?.uid && user.uid === selectedSong.submittedBy" class="detail-actions">
        <a class="edit-link" :href="`#edit/${selectedSong.id}`" :aria-label="`Edit ${selectedSong.title}`">Edit song</a>
        <button type="button" class="delete-link" :disabled="!!deleting" :aria-label="`Delete ${selectedSong.title}`" @click="deleteCurrentSong(selectedSong)">
          {{ deleting ? 'Deleting…' : 'Delete song' }}
        </button>
      </div>
    </div>
    <p v-if="deleteError" class="delete-error" role="alert">{{ deleteError }}</p>
    <p class="detail-meta">{{ [selectedSong.film && `Film or album: ${selectedSong.film}`, selectedSong.composer && `Composer: ${selectedSong.composer}`].filter(Boolean).join(' · ') }}</p><div v-if="selectedSong.key" class="detail-tags"><span>KEY OF {{ selectedSong.key }}</span></div><div class="sheet-divider"></div><p class="section-label">CHORDS & LYRICS <Sparkles :size="12" aria-hidden="true" /></p><ChordSheet :key="selectedSong.id" :content="selectedSong.content" controls /><section v-if="selectedSong.footnote?.trim()" class="song-footnote"><h2>Footnote</h2><p>{{ selectedSong.footnote }}</p></section></article><div class="detail-sidebar"><SurpriseCard class="detail-surprise" :songs="songs" :exclude-id="selectedSong.id" :loading="loading" :error="error" /></div></div></main>
</template>

<style scoped>
.detail-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; flex: 0 0 auto; max-width: 100%; }
.detail-actions > * { white-space: nowrap; }
.delete-error { color: var(--action-danger); }
.detail-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.detail-heading > div { min-width: 0; }
.detail-heading > div:first-child { flex: 1 1 240px; }
.detail-heading h1 { overflow-wrap: anywhere; }
</style>
