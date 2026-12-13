<script setup>
import { computed, reactive, shallowRef, watch } from 'vue'
import schema from './song-sheet.schema.json'
import ChordSheet from './ChordSheet.vue'
import { makeSheet } from './songSheet'
import { parseSongJson } from './bulkSheets'
import { detectKey } from './detectKey'

const props = defineProps({
  initialSheet: { type: Object, default: null },
  saving: Boolean,
  saveError: { type: String, default: '' },
  submitLabel: { type: String, default: 'Submit song' },
  editing: Boolean,
})
const emit = defineEmits(['submit', 'dirty'])
const fields = [
  { name: 'title', label: 'Song title', placeholder: 'Mazhaiyin Osai', required: true },
  { name: 'film', label: 'Film or album' },
  { name: 'composer', label: 'Composer' },
  { name: 'key', label: 'Key', placeholder: 'Am' },
]
const details = reactive(Object.fromEntries(fields.map(({ name }) => [name, props.initialSheet?.[name] || ''])))
const content = shallowRef(props.initialSheet?.content || '')
const keyOverridden = shallowRef(!!props.initialSheet?.key)
const estimatedKey = computed(() => !props.editing && !keyOverridden.value ? detectKey(content.value) : '')
const displayedKey = computed({
  get: () => keyOverridden.value || props.editing ? details.key : estimatedKey.value,
  set: value => { details.key = value; keyOverridden.value = true },
})
const status = shallowRef('')
const error = shallowRef('')
const reading = shallowRef(false)
const maxLength = schema.properties.content.maxLength
const example = '[C]மழையின் [G]ஓசை\n[Am]A melody [F]begins'
const baseline = JSON.stringify({ ...details, content: content.value })
watch(() => JSON.stringify({ ...details, content: content.value }), value => emit('dirty', value !== baseline), { flush: 'sync' })

function clearFeedback() {
  status.value = ''
  error.value = ''
}

async function importFile(event) {
  const input = event.target
  const file = input.files[0]
  input.value = ''
  if (!file) return

  clearFeedback()
  reading.value = true
  try {
    if (file.size > 256 * 1024) throw new Error('Choose a file smaller than 256 KB.')
    const source = (await file.text()).replace(/^\uFEFF/, '')
    if (/\.json$/i.test(file.name)) {
      let sheet
      try { sheet = parseSongJson(source) }
      catch { throw new Error('Choose a valid version 1 Tamil Chords Atlas song sheet.') }
      keyOverridden.value = !!sheet.key.trim()
      for (const { name } of fields) details[name] = sheet[name]
      content.value = sheet.content.replace(/\r\n?/g, '\n')
    } else {
      if (!/\.(txt|cho|chopro|chordpro)$/i.test(file.name)) {
        throw new Error('Choose a plain-text chord sheet or an Atlas JSON file.')
      }
      const lyrics = source.replace(/\r\n?/g, '\n')
      if (!lyrics.trim() || lyrics.length > maxLength) {
        throw new Error('Choose a nonempty chord sheet with up to 40,000 characters.')
      }
      content.value = lyrics
    }
    status.value = 'File loaded. You can edit the contents below.'
  } catch (failure) {
    error.value = failure.message
  } finally {
    reading.value = false
  }
}

function downloadSheet() {
  clearFeedback()
  let sheet
  try { sheet = makeSheet({ ...details, key: displayedKey.value }, content.value) }
  catch (failure) { error.value = failure.message; return }
  const url = URL.createObjectURL(new Blob([JSON.stringify(sheet, null, 2) + '\n'], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'atlas-song-sheet.json'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  status.value = 'Song sheet download started.'
}
function submit() {
  if (props.saving || reading.value) return
  clearFeedback()
  try { emit('submit', makeSheet({ ...details, key: displayedKey.value }, content.value)) }
  catch (failure) { error.value = failure.message }
}
</script>

<template>
    <div class="submission-layout">
      <form class="submission-form" @submit.prevent="submit" @input="clearFeedback">
        <fieldset :disabled="saving || reading" class="submission-fields">
        <section aria-labelledby="song-details">
          <h2 id="song-details">Song details</h2>
          <div class="fields">
            <label v-for="field in fields" :key="field.name">
              {{ field.label }} <small v-if="!field.required">Optional</small>
              <input v-if="field.name === 'key'" v-model="displayedKey" :placeholder="field.placeholder"
                :maxlength="schema.properties.key.maxLength" />
              <input v-else v-model="details[field.name]" :required="field.required"
                :placeholder="field.placeholder" :maxlength="schema.properties[field.name].maxLength" />
              <small v-if="field.name === 'key' && estimatedKey">Estimated from chords; you can change it.</small>
            </label>
          </div>
        </section>
        <section class="editor" aria-labelledby="sheet-heading">
          <h2 id="sheet-heading">Chords &amp; lyrics</h2>
          <p id="format-hint">Paste your sheet below or upload a plain-text chord sheet or Atlas JSON file.</p>
          <label class="upload">
            Choose a chord sheet
            <input type="file" accept=".txt,.cho,.chopro,.chordpro,.json" :disabled="reading" @change="importFile" />
          </label>
          <label for="sheet-content">Sheet contents</label>
          <textarea id="sheet-content" v-model="content" :placeholder="example" :maxlength="maxLength"
            :disabled="reading" aria-describedby="format-hint" required rows="9"></textarea>
        </section>
        </fieldset>
        <p v-if="error || saveError" class="feedback error" role="alert">{{ error || saveError }}</p>
        <p v-if="status" class="feedback" role="status">{{ status }}</p>
        <p v-if="saving" class="feedback" role="status">Saving your song… Keep this page open until it finishes.</p>
        <button class="download" type="submit" :disabled="reading || saving">{{ saving ? 'Saving…' : submitLabel }}</button>
        <button class="download secondary" type="button" :disabled="reading || saving" @click="downloadSheet">Download song sheet ↓</button>
        <a v-if="editing" class="cancel-link" href="#my-songs">Cancel</a>
      </form>
      <aside class="submission-aside">
        <section class="format-card" aria-labelledby="format-heading">
          <h2 id="format-heading">How to write chords</h2>
          <p>Put the chord in square brackets just before the lyric where it starts. Leave a blank line between verses.</p>
          <pre>{{ example }}</pre>
        </section>
        <section class="preview-card" aria-labelledby="preview-heading">
          <h2 id="preview-heading">Preview</h2>
          <p v-if="!content.trim()">Your chord sheet will appear here as you edit.</p>
          <ChordSheet v-else class="sheet-preview" :content="content" />
        </section>
      </aside>
    </div>
</template>

<style scoped>
.submission-fields { border: 0; padding: 0; margin: 0; min-width: 0; }
.secondary { margin: 10px 0 0 10px; }
.cancel-link { display: inline-block; margin: 18px; font-size: 13px; }
.submission-layout { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 32px; padding-bottom: 72px; align-items: start; }
.submission-form, .preview-card { background: #fff; border: 1px solid #dce2d8; }
.submission-form, .preview-card, .format-card { padding: clamp(20px, 3vw, 36px); }
.submission-layout h2 { font: 400 27px 'DM Serif Display', Georgia, serif; margin-bottom: 15px; }
.fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
label { display: block; font-size: 13px; font-weight: 700; }
label small { margin-left: 4px; color: #617064; font-weight: 400; }
.fields input, textarea { width: 100%; margin-top: 7px; padding: 11px 12px; border: 1px solid #b8c2b5; background: #fbfaf5; color: inherit; font: inherit; }
textarea { display: block; resize: vertical; font: 14px/1.7 ui-monospace, monospace; }
textarea:focus-visible { outline: 2px solid #ad684b; outline-offset: 4px; }
.editor { border-top: 1px solid #e4e9df; margin: 26px 0; padding-top: 24px; }
.editor p, .submission-aside p { color: #526357; font-size: 13px; line-height: 1.65; }
.upload { background: #eef1e8; padding: 13px; margin: 0 0 18px; }
.upload input { display: block; max-width: 100%; margin-top: 7px; font-size: 12px; }
.download { background: #304e3c; color: #fff; border: 0; padding: 13px 18px; font-weight: 700; cursor: pointer; }
.download:disabled { opacity: .65; cursor: wait; }
.format-card { background: #e7ecdf; margin-bottom: 16px; }
.format-card pre { margin: 0; padding: 12px; background: #fbfaf5; white-space: pre-wrap; overflow-wrap: anywhere; }
.sheet-preview { max-height: 360px; overflow: auto; }
.feedback { font-size: 13px; }
.error { color: #9b3428; }
@media (max-width: 760px) { .submission-layout { grid-template-columns: minmax(0, 1fr); gap: 20px; padding-bottom: 48px; } }
@media (max-width: 440px) { .fields { grid-template-columns: 1fr; } }
</style>
