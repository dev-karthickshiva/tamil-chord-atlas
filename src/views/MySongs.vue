<script setup>
import { computed, shallowRef, watch } from 'vue'
import { Search, ArrowUpRight } from '@lucide/vue'
import { deleteSong, subscribeMySongs } from '../services/songs'

const props = defineProps({ user: { type: Object, default: null }, checking: Boolean, notice: { type: String, default: '' } })
const songs = shallowRef([])
const loading = shallowRef(false)
const error = shallowRef('')
const search = shallowRef('')
const attempt = shallowRef(0)
const deleting = shallowRef('')
const deleteError = shallowRef('')
async function removeSong(song) {
  if (deleting.value || !window.confirm(`Delete “${song.title}”? This will remove it from the public catalog.`)) return
  deleting.value = song.id
  deleteError.value = ''
  try {
    await deleteSong(song.id)
  } catch (failure) {
    console.error('Unable to delete song:', failure)
    deleteError.value = 'Unable to delete the song. Check your connection and try again.'
  } finally {
    deleting.value = ''
  }
}
watch([() => props.user?.uid, attempt], ([uid], previous, onCleanup) => {
  songs.value = []
  search.value = ''
  error.value = ''
  loading.value = !!uid
  if (!uid) return
  let active = true
  const unsubscribe = subscribeMySongs(uid, records => {
    if (!active) return
    songs.value = records
    loading.value = false
  }, failure => {
    if (!active) return
    console.error('Unable to load submitted songs:', failure)
    error.value = failure.code === 'failed-precondition'
      ? 'Your songs are temporarily unavailable. Please try again shortly.'
      : failure.code === 'permission-denied' || failure.code === 'unauthenticated'
        ? 'Unable to access your songs. Sign in again and try again.'
        : 'Unable to load your songs. Check your connection and try again.'
    loading.value = false
  })
  onCleanup(() => { active = false; unsubscribe() })
}, { immediate: true })
const visibleSongs = computed(() => {
  const term = search.value.trim().toLocaleLowerCase()
  return songs.value.filter(song => [song.title, song.film, song.composer, song.key]
    .some(value => value.toLocaleLowerCase().includes(term)))
})
const dateLabel = value => value?.toDate ? value.toDate().toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'Pending'
</script>

<template>
  <main class="wrap main-content my-songs">
    <div class="page-heading"><div><h1>My <em>songs.</em></h1><p>Your contributions to the atlas, ready to refine and play.</p></div></div>
    <p v-if="checking" class="empty-state" role="status">Checking your session…</p>
    <div v-else-if="!user" class="empty-state"><p>Sign in to see and edit your submissions.</p><a href="#login">Login to continue →</a></div>
    <template v-else>
      <p v-if="notice" class="saved-notice" role="status">{{ notice }}</p>
      <p v-if="deleteError" class="delete-error" role="alert">{{ deleteError }}</p>
      <div class="list-heading"><h2>Submitted songs <span>{{ songs.length }}</span></h2><a class="back-link" href="#submit">Submit a song <ArrowUpRight :size="16" aria-hidden="true" /></a></div>
      <div class="search-bar"><Search class="search-icon" :size="18" aria-hidden="true" /><label class="sr-only" for="my-song-search">Search your songs</label><input id="my-song-search" v-model="search" type="search" placeholder="Search by song, film, composer or key..." /></div>
      <p v-if="loading" class="empty-state" role="status">Loading your songs…</p>
      <div v-else-if="error" class="empty-state" role="alert"><p>{{ error }}</p><button @click="attempt++">Try again</button></div>
      <div v-else-if="!songs.length" class="empty-state"><h3>Your collection starts here</h3><p>You haven’t submitted any songs yet.</p><a href="#submit">Submit your first song →</a></div>
      <div v-else-if="!visibleSongs.length" class="empty-state"><h3>No songs found</h3><button @click="search = ''">Clear search</button></div>
      <ul v-else class="submission-list">
        <li v-for="song in visibleSongs" :key="song.id" class="submission-row">
          <div class="submission-info"><h2>{{ song.title }}</h2><p>{{ [song.film, song.composer].filter(Boolean).join(' · ') }}</p><p><span v-if="song.key">Key of {{ song.key }} · </span>Submitted {{ dateLabel(song.submittedAt) }}</p></div>
          <div class="submission-actions"><a class="edit-link" :href="`#edit/${song.id}`" :aria-label="`Edit ${song.title}`">Edit <ArrowUpRight :size="16" aria-hidden="true" /></a><button class="delete-link" :disabled="!!deleting" :aria-label="`Delete ${song.title}`" @click="removeSong(song)">{{ deleting === song.id ? 'Deleting…' : 'Delete' }}</button></div>
        </li>
      </ul>
    </template>
  </main>
</template>

<style scoped>
.my-songs { padding-bottom: 72px; }
.list-heading { flex-wrap: wrap; gap: 16px; }
.list-heading h2 { margin: 0; font-size: 28px; }
.list-heading .back-link { flex-shrink: 0; }
.submission-list { list-style: none; padding: 0; margin: 0; }
.submission-row { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 24px 0; border-bottom: 1px solid #dce2d8; }
.submission-info { min-width: 0; overflow-wrap: anywhere; }
.submission-info h2 { margin: 0 0 8px; font: 400 24px 'Lora', Georgia, serif; }
.submission-info h2 span { display: block; margin-top: 5px; font-size: 16px; color: #617064; }
.submission-info p { margin: 5px 0 0; font-size: 13px; color: #526357; line-height: 1.6; }
.edit-link { display: flex; gap: 10px; align-items: center; padding: 12px 18px; background: #304e3c; color: #fff; text-decoration: none; font-size: 13px; flex-shrink: 0; }
.submission-actions { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.delete-link { border: 1px solid #ad684b; background: transparent; color: #984e36; padding: 11px 14px; cursor: pointer; font-size: 13px; }
.delete-link:disabled { opacity: .6; cursor: wait; }
.delete-error { color: #984e36; }
:global([data-theme='dark'] .delete-link), :global([data-theme='dark'] .delete-error) { color: #e6b39d; }
.saved-notice { padding: 16px; background: #e7ecdf; }
:global([data-theme='dark'] .submission-row) { border-color: #405044; }
:global([data-theme='dark'] .submission-info p), :global([data-theme='dark'] .submission-info h2 span) { color: #c0cdbd; }
:global([data-theme='dark'] .edit-link) { background: #d2ddce; color: #19271e; }
:global([data-theme='dark'] .saved-notice) { background: #304337; }
@media (max-width: 440px) { .list-heading { align-items: flex-start; flex-direction: column; } .submission-row { gap: 12px; align-items: flex-start; flex-direction: column; } .edit-link { padding: 12px; } }
</style>
