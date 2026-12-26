<script setup>
import { computed, ref, shallowRef } from 'vue'
import { Upload, FileMusic, CheckCircle2, AlertCircle, LoaderCircle, Trash2, ArrowRight, Sparkles } from '@lucide/vue'
import { auth } from '../services/firebase'
import { newSongReference, saveSong } from '../services/songs'
import { parseBulkSheet } from '../utils/bulkSheets'

const props = defineProps({ uid: { type: String, required: true } })
const entries = ref([])
const busy = shallowRef(false)
const message = shallowRef('')
const rightsConfirmed = shallowRef(false)
const pending = computed(() => entries.value.filter(entry => entry.sheet && entry.state !== 'Submitted'))
const readyCount = computed(() => entries.value.filter(entry => entry.state === 'Ready').length)
const failedCount = computed(() => entries.value.filter(entry => entry.state === 'Failed').length)
const submittedCount = computed(() => entries.value.filter(entry => entry.state === 'Submitted').length)
const invalidCount = computed(() => entries.value.filter(entry => entry.state === 'Invalid').length)

async function chooseFiles(event) {
  const files = Array.from(event.target.files)
  event.target.value = ''
  if (!files.length) return
  rightsConfirmed.value = false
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
  if (busy.value || !rightsConfirmed.value) return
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
  <section class="bulk" aria-labelledby="bulk-heading" :aria-busy="busy">
    <div class="bulk-intro">
      <div>
        <p class="eyebrow">SHARE MORE MUSIC <Sparkles :size="12" aria-hidden="true" /></p>
        <h2 id="bulk-heading">Upload several songs</h2>
        <p class="intro-copy">Have song sheets ready? Add them together, review each file, and submit them to the atlas.</p>
      </div>
      <span class="intro-icon" aria-hidden="true"><FileMusic :size="26" /></span>
    </div>

    <div class="upload-area">
      <div class="upload-copy">
        <span class="upload-icon" aria-hidden="true"><Upload :size="20" /></span>
        <div><h3>Choose your song sheets</h3><p>Atlas JSON files from the editor · Up to 256 KB per file</p></div>
      </div>
      <label class="choose-button" :class="{ disabled: busy }">
        <input class="file-input" type="file" accept=".json,application/json" multiple :disabled="busy" @change="chooseFiles" />
        <span>{{ entries.length ? 'Add more files' : 'Choose files' }}</span>
      </label>
    </div>

    <div v-if="entries.length" class="review">
      <div class="review-heading">
        <div><p class="eyebrow">YOUR SELECTION</p><h3>Review your files <span>{{ entries.length }}</span></h3></div>
        <p>{{ readyCount }} ready<span v-if="failedCount"> · {{ failedCount }} failed</span><span v-if="invalidCount"> · {{ invalidCount }} invalid</span><span v-if="submittedCount"> · {{ submittedCount }} submitted</span></p>
      </div>
      <ul class="files" aria-label="Selected song sheets">
        <li v-for="entry in entries" :key="entry.id">
          <span class="file-icon" aria-hidden="true"><FileMusic :size="18" /></span>
          <div class="file-info">
            <strong>{{ entry.sheet?.title || entry.name }}</strong>
            <span v-if="entry.sheet" class="filename">{{ entry.name }}</span>
            <span v-if="entry.estimated" class="file-meta">Estimated key: {{ entry.sheet.key }}</span>
            <span class="file-status" :class="entry.state.toLowerCase()">
              <CheckCircle2 v-if="entry.state === 'Submitted' || entry.state === 'Ready'" :size="14" aria-hidden="true" />
              <LoaderCircle v-else-if="entry.state === 'Submitting'" :size="14" aria-hidden="true" />
              <AlertCircle v-else :size="14" aria-hidden="true" />
              {{ entry.state }}<template v-if="entry.detail"> — {{ entry.detail }}</template>
            </span>
          </div>
          <button class="remove" type="button" :disabled="busy" :aria-label="`Remove ${entry.name}`" @click="entries = entries.filter(item => item.id !== entry.id)"><Trash2 :size="16" aria-hidden="true" /><span>Remove</span></button>
        </li>
      </ul>
    </div>

    <p v-if="message" class="message" role="status">{{ message }}</p>
    <label v-if="pending.length" class="rights-check"><input type="checkbox" v-model="rightsConfirmed" :disabled="busy" /> <span>I confirm I have the right to publish all selected sheets. <a href="/copyright/" target="_blank" rel="noopener">Copyright policy</a></span></label>
    <div class="bulk-footer">
      <p>Need a song sheet? Use the editor below and choose <strong>Download song sheet</strong>.</p>
      <button class="submit" type="button" :disabled="busy || !pending.length || !rightsConfirmed" @click="submitAll">{{ busy ? 'Please wait…' : `Submit ${pending.length} ${pending.length === 1 ? 'song' : 'songs'}` }} <ArrowRight :size="16" aria-hidden="true" /></button>
    </div>
  </section>
</template>

<style scoped>
.rights-check { display: flex; align-items: flex-start; gap: 9px; line-height: 1.6; font-size: 13px; margin-top: 20px; }
.rights-check input { flex-shrink: 0; margin-top: 4px; }
.rights-check a { text-decoration: underline; }
.bulk { max-width: 880px; background: #fff; border: 1px solid #dce2d8; padding: clamp(20px, 3vw, 36px); margin-bottom: 32px; }
.bulk-intro { display: flex; justify-content: space-between; gap: 20px; align-items: flex-start; }
.eyebrow { margin: 0 0 10px; color: #667b69; font-size: 10px; font-weight: 700; letter-spacing: .14em; }
.eyebrow span { color: #aa684c; }
h2 { font: 400 30px/1.2 'Lora', Georgia, serif; letter-spacing: -.025em; margin: 0 0 10px; }
.intro-copy, .upload-copy p, .bulk-footer p, .review-heading > p { color: #526357; font-size: 13px; line-height: 1.65; margin: 0; }
.intro-copy { max-width: 560px; }
.intro-icon, .upload-icon, .file-icon { display: grid; place-items: center; flex-shrink: 0; color: #526e58; background: #e7ecdf; }
.intro-icon { width: 52px; height: 52px; }
.upload-area { margin-top: 26px; padding: 20px; border: 1px dashed #a9b9a8; background: #f5f7f1; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
.upload-copy { display: flex; align-items: center; gap: 14px; }
.upload-icon { width: 44px; height: 44px; }
h3 { margin: 0; font-size: 14px; }
.upload-copy p { margin-top: 4px; }
.choose-button, .submit { min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 12px; padding: 12px 18px; font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap; }
.choose-button { position: relative; border: 1px solid #8c9e8d; color: #304e3c; background: #fff; }
.choose-button:hover { background: #e7ecdf; }
.file-input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.choose-button:focus-within { outline: 2px solid #ad684b; outline-offset: 4px; }
.disabled, button:disabled { opacity: .55; cursor: default; }
.review { margin-top: 28px; }
.review-heading { display: flex; justify-content: space-between; align-items: end; gap: 12px; }
.review-heading h3 { font: 400 21px 'Lora', Georgia, serif; }
.review-heading h3 span { font: 700 10px 'DM Sans', sans-serif; background: #e7ecdf; color: #526e58; border-radius: 20px; padding: 5px 8px; vertical-align: middle; }
.files { list-style: none; padding: 0; margin: 12px 0 0; border-top: 1px solid #dce2d8; }
.files li { display: flex; align-items: flex-start; gap: 14px; padding: 16px 0; border-bottom: 1px solid #dce2d8; }
.file-icon { width: 38px; height: 38px; }
.file-info { flex: 1; min-width: 0; overflow-wrap: anywhere; font-size: 13px; line-height: 1.5; }
.file-info strong, .file-info > span { display: block; }
.filename, .file-meta { color: #526357; margin-top: 3px; font-size: 12px; }
.file-status { display: flex !important; align-items: flex-start; gap: 6px; margin-top: 6px; color: #42664b; font-size: 12px; font-weight: 700; }
.file-status svg { flex-shrink: 0; margin-top: 2px; }
.file-status.invalid, .file-status.failed { color: #a44f3b; }
.remove { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 8px; border: 0; background: transparent; color: #526357; font-size: 12px; cursor: pointer; }
.remove:hover { color: #a44f3b; }
.message { padding: 12px 14px; background: #e7ecdf; font-size: 13px; line-height: 1.5; margin: 20px 0 0; }
.bulk-footer { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-top: 24px; }
.bulk-footer p { max-width: 430px; }
.submit { border: 0; background: #304e3c; color: #fff; }
.submit:not(:disabled):hover { background: #41634b; }
:global([data-theme='dark'] .bulk) { background: #243329; border-color: #405344; }
:global([data-theme='dark'] .intro-copy), :global([data-theme='dark'] .upload-copy p), :global([data-theme='dark'] .bulk-footer p), :global([data-theme='dark'] .review-heading > p), :global([data-theme='dark'] .filename), :global([data-theme='dark'] .file-meta), :global([data-theme='dark'] .remove), :global([data-theme='dark'] .eyebrow) { color: #c0cdbd; }
:global([data-theme='dark'] .upload-area) { background: #1d2c22; border-color: #758a77; }
:global([data-theme='dark'] .intro-icon), :global([data-theme='dark'] .upload-icon), :global([data-theme='dark'] .file-icon), :global([data-theme='dark'] .message), :global([data-theme='dark'] .review-heading h3 span) { background: #304337; color: #d2ddce; }
:global([data-theme='dark'] .choose-button) { background: #243329; color: #edf2e8; border-color: #8da18e; }
:global([data-theme='dark'] .choose-button:hover) { background: #405344; }
:global([data-theme='dark'] .files), :global([data-theme='dark'] .files li) { border-color: #405344; }
:global([data-theme='dark'] .file-status) { color: #b9d7bc; }
:global([data-theme='dark'] .file-status.invalid), :global([data-theme='dark'] .file-status.failed) { color: #f1b49f; }
:global([data-theme='dark'] .submit) { background: #d2ddce; color: #19271e; }
:global([data-theme='dark'] .submit:not(:disabled):hover) { background: #e5e9de; }
@media (max-width: 600px) { .intro-icon { display: none; } .upload-area, .bulk-footer { align-items: stretch; flex-direction: column; } .choose-button, .submit { width: 100%; } .review-heading { align-items: flex-start; flex-direction: column; } .remove span { display: none; } }
</style>
