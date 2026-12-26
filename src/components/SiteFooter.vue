<script setup>
import { ArrowUp, Heart } from '@lucide/vue'
import { privacyPolicy } from '../privacy.js'
import { editorialLinks } from '../editorial.js'
defineEmits(['showCatalog'])
</script>
<template>
    <footer><div class="wrap footer-inner"><a class="brand" href="/" @click="$emit('showCatalog')"><span class="brand-mark">த<span>✦</span></span><span class="brand-text">TAMIL CHORD<strong>ATLAS</strong></span></a><p>For the love of Tamil music. <Heart :size="14" aria-hidden="true" /></p><div class="footer-links"><a v-for="link in editorialLinks" :key="link.href" :href="link.href">{{ link.label }}</a><a :href="privacyPolicy.path">Privacy policy</a><a href="#top">BACK TO TOP <ArrowUp :size="14" aria-hidden="true" /></a></div></div></footer>
</template>

<style scoped>
.footer-links { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 20px; }
.footer-links a { min-height: 44px; display: inline-flex; align-items: center; gap: 5px; font-size: 12px; }
.footer-links a:first-child { text-decoration: underline; text-underline-offset: 3px; }
.footer-links a:last-child { font-size: 9px; letter-spacing: .12em; font-weight: 700; }
</style>
