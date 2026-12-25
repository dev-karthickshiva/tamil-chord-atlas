<script setup>
import MusicLoader from '../components/MusicLoader.vue'
import { ArrowUpRight, Music2, Sparkles } from '@lucide/vue'
import { onUnmounted, shallowRef } from 'vue'
import SongEditor from '../components/SongEditor.vue'
import BulkSongUpload from '../components/BulkSongUpload.vue'
import { newSongReference, saveSong } from '../services/songs'

const props = defineProps({ user: { type: Object, default: null }, checking: Boolean })
const emit = defineEmits(['dirty'])
const draftKey = props.user ? `atlas:song-draft:${props.user.uid}` : null
const draft = shallowRef(null)
let savedDraft
if (draftKey) {
  try {
    const stored = localStorage.getItem(draftKey)
    const parsed = JSON.parse(stored)
    if (parsed && typeof parsed.keyOverridden === 'boolean' &&
      ['title', 'film', 'composer', 'key', 'footnote', 'content'].every(field => typeof parsed[field] === 'string')) {
      draft.value = parsed
      savedDraft = stored
    }
  } catch { /* The editor is still usable when browser storage is unavailable. */ }
}

const saving = shallowRef(false)
const status = shallowRef('')
const error = shallowRef('')
const draftStatus = shallowRef(draft.value ? 'Draft restored from this browser.' : '')
const editorVersion = shallowRef(0)
let pendingReference
let mounted = true
onUnmounted(() => { mounted = false })

function saveDraft(snapshot) {
  if (saving.value || !draftKey) return
  status.value = ''
  error.value = ''
  try {
    const serialized = JSON.stringify(snapshot)
    localStorage.setItem(draftKey, serialized)
    savedDraft = serialized
    draft.value = snapshot
    draftStatus.value = 'Draft saved in this browser.'
    emit('dirty', false)
  } catch {
    draftStatus.value = ''
    error.value = 'Unable to save the draft in this browser. Your changes are still in the editor.'
  }
}

function editorDirty(dirty) {
  if (dirty) draftStatus.value = ''
  emit('dirty', dirty)
}

async function submitSong(sheet) {
  if (saving.value) return
  saving.value = true
  status.value = ''
  error.value = ''
  draftStatus.value = ''
  pendingReference ||= newSongReference()
  try {
    await saveSong(pendingReference, sheet)
  } catch (failure) {
    error.value = failure.code === 'permission-denied'
      ? 'Unable to submit. Sign in again and check your song details.'
      : 'Unable to submit. Check your connection and try again. Your sheet is still here.'
    saving.value = false
    return
  }
  try {
    if (savedDraft && localStorage.getItem(draftKey) === savedDraft) localStorage.removeItem(draftKey)
  } catch {
    draftStatus.value = 'The saved draft could not be removed from this browser.'
  }
  draft.value = null
  savedDraft = undefined
  pendingReference = undefined
  editorVersion.value++
  saving.value = false
  if (mounted) emit('dirty', false)
  status.value = 'Song submitted. It is now available in the catalog.'
}

</script>

<template>
  <main class="wrap main-content submit-page">
    <div class="page-heading">
      <div>
        <h1>Submit <em>a song.</em></h1>
        <p v-if="user">Share a chord sheet with Tamil or romanized lyrics. Submitted songs appear in the catalog.</p>
        <p v-else>Every song has a place in the atlas.</p>
      </div>
    </div>

    <MusicLoader v-if="checking" class="access-card">Checking your session…</MusicLoader>
    <div v-else-if="!user" class="access-layout">
      <section class="access-card" aria-labelledby="access-heading">
        <p class="section-label">SHARE THE MUSIC <Sparkles :size="12" aria-hidden="true" /></p>
        <h2 id="access-heading">A song worth sharing<br /><em>starts with you.</em></h2>
        <p>Some songs stay with us long after the last note. A familiar melody, a favourite lyric, a chord that brings it all back.</p>
        <p>Sign in to prepare a chord sheet and help keep the music we love ready to play, one song at a time.</p>
        <a class="access-link" href="#login">Login to continue <ArrowUpRight :size="16" aria-hidden="true" /></a>
      </section>
      <aside class="access-note">
        <Music2 :size="26" aria-hidden="true" />
        <h2>Made for music,<br /><em>made together.</em></h2>
        <p>New accounts are by invitation. If you’d like to join, reach out to an existing member.</p>
      </aside>
    </div>
    <template v-else>
      <p v-if="status" role="status">{{ status }} <a href="#my-songs">View my songs →</a></p>
      <SongEditor :key="editorVersion" :draft="draft" :saving="saving" :save-error="error" :draft-status="draftStatus"
        @submit="submitSong" @save-draft="saveDraft" @dirty="editorDirty" />
      <BulkSongUpload :key="user.uid" :uid="user.uid" />
    </template>
  </main>
</template>

<style scoped>
.access-layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 32px; max-width: 880px; padding-bottom: 80px; align-items: start; }
.access-card { background: #fff; border: 1px solid #dce2d8; padding: clamp(24px, 4vw, 42px); }
.access-card h2, .access-note h2 { font: 400 30px/1.2 'Lora', Georgia, serif; margin: 18px 0; }
.access-card h2 em, .access-note h2 em { color: #aa684c; font-weight: 400; }
.access-card > p:not(.section-label), .access-note p { color: #526357; font-size: 14px; line-height: 1.8; }
.access-link { display: flex; justify-content: space-between; margin-top: 26px; padding: 14px 17px; background: #304e3c; color: #fff; font-size: 13px; font-weight: 700; text-decoration: none; }
.access-link:hover { background: #41634b; }
.access-note { background: #e7ecdf; padding: 30px; }
.access-note > span { color: #a96d50; font-size: 28px; }
.access-note h2 { font-size: 27px; }
:global([data-theme='dark'] .access-card) { background: #243329; border-color: #405344; }
:global([data-theme='dark'] .access-note) { background: #304337; }
:global([data-theme='dark'] .access-card > p:not(.section-label)), :global([data-theme='dark'] .access-note p) { color: #c0cdbd; }
:global([data-theme='dark'] .access-card h2 em), :global([data-theme='dark'] .access-note h2 em) { color: #e1a487; }
:global([data-theme='dark'] .access-link) { background: #d2ddce; color: #19271e; }
:global([data-theme='dark'] .access-link:hover) { background: #e5e9de; }
@media (max-width: 650px) { .access-layout { grid-template-columns: 1fr; gap: 16px; padding-bottom: 48px; } }
</style>
