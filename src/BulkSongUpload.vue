<script setup>
import { computed, ref, shallowRef } from 'vue'
import { auth } from './firebase'
import { newSongReference, saveSong } from './songs'
import { parseBulkSheet } from './bulkSheets'

const props = defineProps({ uid: { type: String, required: true } })
const entries = ref([])
const busy = shallowRef(false)
const message = shallowRef('')
const pending = computed(() => entries.value.filter(entry => entry.sheet && entry.state !== 'Submitted'))

async function chooseFiles(event) {
  const files = Array.from(event.target.files)
  event.target.value = ''
  if (!files.length) return
  busy.value = true
  message.value = ''
  const added = []
  for (const file of files) {
    const entry = { id: crypto.randomUUID(), name: file.name, sheet: null, state: 'Invalid', detail: '', reference: null }
    try {
      if (!/\.json$/i.test(file.name)) throw new Error('Choose an Atlas JSON file.')
      if (file.size > 256 * 1024) throw new Error('File must be smaller than 256 KB.')
      const source = await file.text()
      entry.sheet = parseBulkSheet(source)
      const suppliedKey = JSON.parse(source.replace(/^\uFEFF/, '')).key
      entry.estimated = !suppliedKey?.trim() && !!entry.sheet.key
      entry.state = 'Ready'
    } catch (error) { entry.detail = error.message }
    added.push(entry)
  }
  entries.value.push(...added)
  busy.value = false
}
async function submitAll() {
  if (busy.value) return
  busy.value = true
  message.value = ''
  for (const entry of pending.value) {
    if (auth.currentUser?.uid !== props.uid) { message.value = 'Your session changed. Sign in again to continue.'; break }
    entry.reference ||= newSongReference()
    entry.state = 'Submitting'
    entry.detail = ''
    try {
      await saveSong(entry.reference, entry.sheet)
      entry.state = 'Submitted'
    } catch {
      entry.state = 'Failed'
      entry.detail = 'Could not submit. Check your connection and sign-in, then retry.'
    }
  }
  busy.value = false
  if (!message.value) message.value = 'Submission finished. Check the status of each file below.'
}
</script>

<template>
  <section class="bulk" aria-labelledby="bulk-heading">
    <h2 id="bulk-heading">Upload several songs</h2>
    <p>Choose Atlas JSON song sheets downloaded from the editor. Review the file list before submitting; each valid song will appear in the catalog.</p>
    <label class="upload">Choose song sheet files
      <input type="file" accept=".json,application/json" multiple :disabled="busy" @change="chooseFiles" />
    </label>
    <p v-if="message" role="status">{{ message }}</p>
    <ul v-if="entries.length" class="files" aria-label="Selected song sheets">
      <li v-for="entry in entries" :key="entry.id">
        <div><strong>{{ entry.sheet?.title || entry.name }}</strong><span v-if="entry.sheet">{{ entry.name }}</span><span v-if="entry.estimated">Estimated key: {{ entry.sheet.key }}</span><span>{{ entry.state }}<template v-if="entry.detail"> — {{ entry.detail }}</template></span></div>
        <button type="button" :disabled="busy" :aria-label="`Remove ${entry.name}`" @click="entries = entries.filter(item => item.id !== entry.id)">Remove</button>
      </li>
    </ul>
    <button class="submit" type="button" :disabled="busy || !pending.length" @click="submitAll">{{ busy ? 'Please wait…' : `Submit ${pending.length} ${pending.length === 1 ? 'song' : 'songs'}` }}</button>
    <p class="hint">Need a song sheet? Use the single-song editor below and choose “Download song sheet”.</p>
  </section>
</template>

<style scoped>
.bulk { max-width: 880px; background: #fff; border: 1px solid #dce2d8; padding: clamp(20px, 3vw, 36px); margin-bottom: 32px; }
h2 { font: 400 27px 'DM Serif Display', Georgia, serif; margin: 0 0 15px; }
p, .files { color: #526357; font-size: 13px; line-height: 1.65; }
.upload { display: block; background: #eef1e8; padding: 13px; font-size: 13px; font-weight: 700; }
.upload input { display: block; max-width: 100%; margin-top: 7px; }
.files { list-style: none; padding: 0; }
.files li { display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid #dce2d8; }
.files span { display: block; overflow-wrap: anywhere; }
.files button { align-self: center; }
.submit { background: #304e3c; color: #fff; border: 0; padding: 13px 18px; font-weight: 700; cursor: pointer; }
button:disabled { opacity: .6; cursor: default; }
.hint { margin-bottom: 0; }
:global([data-theme='dark'] .bulk) { background: #243329; border-color: #405344; }
:global([data-theme='dark'] .bulk p), :global([data-theme='dark'] .files) { color: #c0cdbd; }
:global([data-theme='dark'] .upload) { background: #304337; }
</style>
