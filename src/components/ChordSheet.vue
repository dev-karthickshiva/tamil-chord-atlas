<script setup>
import { computed, shallowRef, onMounted, onBeforeUnmount } from 'vue'
import { ArrowDown, ArrowUp, Minus, Plus, RotateCcw, Type, Maximize2, Minimize2, Printer } from '@lucide/vue'
import { parseSheet, transposeChord } from '../utils/songSheet'
import { printSheet } from '../utils/printSheet'
const props = defineProps({ content: { type: String, required: true }, controls: Boolean })
const sheet = shallowRef(null)
const isFullscreen = shallowRef(false)
const fallbackFullscreen = shallowRef(false)
const transpose = shallowRef(0)
const fontSize = shallowRef(100)
const printError = shallowRef(false)
const lines = computed(() => parseSheet(props.content).map(line => line.map(part =>
  part.chord ? { ...part, text: transposeChord(part.text, transpose.value) } : part)))
function exportPdf() {
  printError.value = !printSheet()
}
async function toggleFullscreen() {
  if (isFullscreen.value) {
    if (document.fullscreenElement === sheet.value) await document.exitFullscreen()
    else { fallbackFullscreen.value = false; isFullscreen.value = false }
    return
  }
  try {
    if (!sheet.value.requestFullscreen) throw new Error('Fullscreen unavailable')
    await sheet.value.requestFullscreen()
  } catch {
    fallbackFullscreen.value = true
    isFullscreen.value = true
  }
}
function syncFullscreen() {
  if (!fallbackFullscreen.value) isFullscreen.value = document.fullscreenElement === sheet.value
}
function handleKeydown(event) {
  if (event.key === 'Escape' && fallbackFullscreen.value) {
    fallbackFullscreen.value = false
    isFullscreen.value = false
  }
}
onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen)
  document.addEventListener('keydown', handleKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  document.removeEventListener('keydown', handleKeydown)
  if (document.fullscreenElement === sheet.value) document.exitFullscreen()
})
</script>

<template>
  <div ref="sheet" class="sheet-reader" :class="{ 'is-fullscreen': isFullscreen }">
    <div v-if="controls && !isFullscreen" class="sheet-controls" aria-label="Song display controls">
      <div class="control-group" role="group" aria-label="Transpose chords">
        <span class="control-label">Transpose</span>
        <button type="button" aria-label="Transpose down one semitone" :disabled="transpose <= -11" @click="transpose--"><ArrowDown :size="17" aria-hidden="true" /></button>
        <span class="control-value" aria-live="polite">{{ transpose > 0 ? '+' : '' }}{{ transpose }}</span>
        <button type="button" aria-label="Transpose up one semitone" :disabled="transpose >= 11" @click="transpose++"><ArrowUp :size="17" aria-hidden="true" /></button>
        <button type="button" aria-label="Reset transposition" :disabled="transpose === 0" @click="transpose = 0"><RotateCcw :size="17" aria-hidden="true" /></button>
      </div>
      <div class="control-group" role="group" aria-label="Lyrics and chords text size">
        <span class="control-label">Text size</span>
        <button type="button" aria-label="Decrease text size" :disabled="fontSize <= 70" @click="fontSize -= 10"><Type :size="16" aria-hidden="true" /><Minus :size="11" aria-hidden="true" /></button>
        <span class="control-value" aria-live="polite">{{ fontSize }}%</span>
        <button type="button" aria-label="Increase text size" :disabled="fontSize >= 150" @click="fontSize += 10"><Type :size="16" aria-hidden="true" /><Plus :size="11" aria-hidden="true" /></button>
      </div>
      <button class="print-button" type="button" @click="exportPdf"><Printer :size="16" aria-hidden="true" /> Print / save PDF</button>
      <button class="fullscreen-button" type="button" @click="toggleFullscreen"><Maximize2 :size="16" aria-hidden="true" /> Full screen</button>
    </div>
    <p v-if="printError" class="print-error" role="alert">Print is unavailable in this browser. Try another browser or device.</p>
    <p class="print-transpose">Transpose: {{ transpose > 0 ? '+' : '' }}{{ transpose }} semitones</p>
    <button v-if="isFullscreen" class="exit-fullscreen" type="button" aria-label="Exit full screen" @click="toggleFullscreen"><Minimize2 :size="18" aria-hidden="true" /> <span>Exit full screen</span></button>
    <div class="sheet-content" :style="{ fontSize: fontSize + '%' }">
      <div v-for="(line, index) in lines" :key="index" class="sheet-line"><template
        v-for="(part, position) in line" :key="position"><strong v-if="part.chord">[{{ part.text }}]</strong><span v-else>{{ part.text }}</span></template></div>
    </div>
  </div>
</template>

<style scoped>
.sheet-reader.is-fullscreen { position: fixed; inset: 0; z-index: 1000; overflow: auto; background: #fff; color: #26362b; padding: 72px max(24px, calc((100vw - 1000px) / 2)) 48px; }
.sheet-reader:fullscreen { width: 100%; height: 100%; }
:global([data-theme='dark'] .sheet-reader.is-fullscreen) { background: #243329; color: #e5ece2; }
.fullscreen-button, .exit-fullscreen, .print-button { display: inline-flex; align-items: center; gap: 8px; border: 1px solid #dce2d8; background: transparent; color: inherit; padding: 8px 10px; font-size: 12px; font-weight: 700; cursor: pointer; }
.print-button { margin-left: auto; }
.print-error { color: var(--action-danger); }
.print-transpose { display: none; }
.exit-fullscreen { position: absolute; top: 20px; right: 24px; }
.fullscreen-button:hover, .exit-fullscreen:hover { border-color: #a76548; color: #a76548; }
:global([data-theme='dark'] .fullscreen-button), :global([data-theme='dark'] .exit-fullscreen) { border-color: #405344; }
.sheet-controls { display: flex; flex-wrap: wrap; gap: 12px 24px; align-items: center; margin: 0 0 26px; padding: 14px 0; border-bottom: 1px solid #e4e9df; }
.control-group { display: flex; align-items: center; gap: 7px; }
.control-label { color: #758576; font-size: 11px; font-weight: 700; margin-right: 3px; }
.control-group button { display: inline-flex; align-items: center; justify-content: center; gap: 1px; min-width: 34px; height: 34px; padding: 0 3px; border: 1px solid #dce2d8; background: transparent; color: inherit; cursor: pointer; }
.control-group button:hover:not(:disabled) { border-color: #a76548; color: #a76548; }
.control-group button:disabled { opacity: .4; cursor: default; }
.control-value { min-width: 36px; text-align: center; font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums; }
.sheet-content { overflow-wrap: anywhere; }
.sheet-line { min-height: 2em; white-space: pre-wrap; line-height: 2; }
.sheet-line strong { color: #914d34; }
:global([data-theme='dark'] .sheet-line strong) { color: #e1a487; }
:global([data-theme='dark'] .sheet-controls), :global([data-theme='dark'] .control-group button) { border-color: #405344; }
@media print {
  .sheet-controls, .exit-fullscreen, .print-error { display: none !important; }
  .print-transpose { display: block; font-size: 10pt; color: #333; }
  .sheet-reader.is-fullscreen { position: static; overflow: visible; padding: 0; }
  .sheet-line { break-inside: avoid; }
  .sheet-line strong, :global([data-theme='dark']) .sheet-line strong { color: #111; }
}
</style>
