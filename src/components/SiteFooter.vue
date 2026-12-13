<script setup>
import { ArrowUp, Heart } from '@lucide/vue'
defineEmits(['showCatalog'])
</script>
<template>
    <footer><div class="wrap footer-inner"><a class="brand" href="/" @click="$emit('showCatalog')"><span class="brand-mark">த<span>✦</span></span><span class="brand-text">TAMIL CHORDS<strong>ATLAS</strong></span></a><p>For the love of Tamil music. <Heart :size="14" aria-hidden="true" /></p><a href="#top">BACK TO TOP <ArrowUp :size="14" aria-hidden="true" /></a></div></footer>
</template>
