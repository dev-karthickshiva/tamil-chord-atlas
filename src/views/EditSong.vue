<script setup>
import MusicLoader from '../components/MusicLoader.vue'
import { onUnmounted, shallowRef, watch } from 'vue'
import SongEditor from '../components/SongEditor.vue'
import { loadSong, updateSong } from '../services/songs'

const props = defineProps({ songId: { type: String, required: true }, user: { type: Object, default: null }, checking: Boolean })
const emit = defineEmits(['dirty', 'saved'])
const song = shallowRef(null)
const loading = shallowRef(false)
const error = shallowRef('')
const saveError = shallowRef('')
const saving = shallowRef(false)
const attempt = shallowRef(0)
watch([() => props.songId, () => props.user?.uid, attempt], async ([id, uid], previous, onCleanup) => {
  let active = true
  onCleanup(() => { active = false })
  song.value = null
  error.value = ''
  saveError.value = ''
  emit('dirty', false)
  loading.value = !!uid
  if (!uid) return
  try {
    const record = await loadSong(id)
    if (!active) return
    if (!record) error.value = 'This song could not be found.'
    else if (record.submittedBy !== uid) error.value = 'You can only edit songs you submitted.'
    else song.value = record
  } catch {
    if (active) error.value = 'Unable to load this song. Check your connection and try again.'
  } finally { if (active) loading.value = false }
}, { immediate: true })
let mounted = true
onUnmounted(() => { mounted = false })
async function save(sheet) {
  if (saving.value) return
  saving.value = true
  saveError.value = ''
  const uid = props.user?.uid
  try {
    await updateSong(props.songId, sheet)
    if (mounted && props.user?.uid === uid) {
      emit('dirty', false)
      emit('saved', props.songId)
    }
  } catch (failure) {
    if (mounted) saveError.value = failure.code === 'permission-denied'
      ? 'Unable to save. Sign in again and check that this is your song.'
      : 'Unable to save. Check your connection and try again. Your changes are still here.'
  } finally { if (mounted) saving.value = false }
}
</script>

<template>
  <main class="wrap main-content">
    <div class="page-heading"><div><h1>Edit <em>your song.</em></h1><p>Refine the details, chords and lyrics. Saved changes appear in the catalog.</p></div></div>
    <MusicLoader v-if="checking">Checking your session…</MusicLoader>
    <div v-else-if="!user" class="empty-state"><p>Sign in to edit your song.</p><a href="#login">Login to continue →</a></div>
    <MusicLoader v-else-if="loading">Loading your song…</MusicLoader>
    <div v-else-if="error" class="empty-state" role="alert"><p>{{ error }}</p><button @click="attempt++">Try again</button> <a href="#my-songs">Back to My songs</a></div>
    <SongEditor v-else-if="song" :key="`${song.id}-${user.uid}`" :initial-sheet="song" :saving="saving" :save-error="saveError" editing submit-label="Save changes" @submit="save" @dirty="emit('dirty', $event)" />
  </main>
</template>
