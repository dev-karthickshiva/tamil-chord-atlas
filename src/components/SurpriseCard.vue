<script setup>
import { computed } from 'vue'
import { ArrowUpRight, Shuffle } from '@lucide/vue'
import { songPath } from '../seo'
const props = defineProps({ songs: { type: Array, required: true }, excludeId: { type: String, default: '' }, loading: Boolean, error: String })
const candidates = computed(() => props.songs.filter(song => song.id !== props.excludeId))
const openRandomSong = () => {
  if (candidates.value.length) window.location.href = songPath(candidates.value[Math.floor(Math.random() * candidates.value.length)].id)
}
</script>
<template>
<section class="surprise-card" aria-labelledby="surprise-heading"><div class="surprise-mark" aria-hidden="true"><Shuffle :size="30" /></div><div class="surprise-copy"><p class="section-label">A LITTLE SERENDIPITY</p><h2 id="surprise-heading">Let the music find you.</h2><p>Take a chance on a song from the atlas. Your next favourite might be one click away.</p><a href="/catalog/">Or explore the collection <ArrowUpRight :size="14" aria-hidden="true" /></a></div><button type="button" :disabled="loading || !!error || !candidates.length" @click="openRandomSong">Surprise me <Shuffle :size="17" aria-hidden="true" /></button></section>
</template>
