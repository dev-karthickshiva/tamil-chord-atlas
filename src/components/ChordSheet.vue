<script setup>
import { computed, shallowRef } from 'vue'
import { ArrowDown, ArrowUp, Minus, Plus, RotateCcw, Type } from '@lucide/vue'
import { parseSheet, transposeChord } from '../utils/songSheet'
const props = defineProps({ content: { type: String, required: true }, controls: Boolean })
const transpose = shallowRef(0)
const fontSize = shallowRef(100)
const lines = computed(() => parseSheet(props.content).map(line => line.map(part =>
  part.chord ? { ...part, text: transposeChord(part.text, transpose.value) } : part)))
</script>

<template>
  <div>
    <div v-if="controls" class="sheet-controls" aria-label="Song display controls">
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
    </div>
    <div class="sheet-content" :style="{ fontSize: fontSize + '%' }">
      <div v-for="(line, index) in lines" :key="index" class="sheet-line"><template
        v-for="(part, position) in line" :key="position"><strong v-if="part.chord">[{{ part.text }}]</strong><span v-else>{{ part.text }}</span></template></div>
    </div>
  </div>
</template>

<style scoped>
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
</style>
