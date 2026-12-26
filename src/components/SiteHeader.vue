<script setup>
import AccountMenu from './AccountMenu.vue'
import { Menu, Moon, Sun, X } from '@lucide/vue'
import { requestAdminEmail } from '../services/firebase'
defineProps(['user', 'page', 'mySongsActive', 'menuOpen', 'theme'])
defineEmits(['showCatalog', 'toggleTheme', 'toggleMenu'])
</script>
<template>
    <header class="site-header">
      <div class="header-inner wrap">
        <a class="brand" href="/" @click="$emit('showCatalog')" aria-label="Tamil Chord Atlas home"><span class="brand-mark">த<span>✦</span></span><span class="brand-text">TAMIL CHORD<strong>ATLAS</strong></span></a>
        <nav id="navigation" :class="{ open: menuOpen }" aria-label="Main navigation">
          <a href="/" :class="{ active: page === 'home' }" :aria-current="page === 'home' ? 'page' : undefined" @click="$emit('showCatalog')">Home</a>
          <a href="/catalog/" :class="{ active: page === 'catalog' }" :aria-current="page === 'catalog' ? 'page' : undefined" @click="$emit('showCatalog')">Catalog</a>
          <a href="/learn/" :class="{ active: page === 'learn' }" :aria-current="page === 'learn' ? 'page' : undefined">Learn</a>
          <a href="/request/" :class="{ active: page === 'request' }" :aria-current="page === 'request' ? 'page' : undefined" @click="$emit('showCatalog')">Request a song</a>
          <a v-if="user?.email === requestAdminEmail" href="/#requests-admin" @click="$emit('showCatalog')">Song requests</a>
          <a v-if="user" href="/#my-songs" :class="{ active: mySongsActive }" :aria-current="page === 'my-songs' ? 'page' : undefined" @click="$emit('showCatalog')">My songs</a>
          <a href="/#submit" :class="{ active: page === 'submit' }" :aria-current="page === 'submit' ? 'page' : undefined" @click="$emit('showCatalog')">Submit a song</a>
          <a v-if="!user" href="/#login" :class="{ active: page === 'login' }" :aria-current="page === 'login' ? 'page' : undefined" @click="$emit('showCatalog')">Login</a>
        </nav>
        <div class="header-controls">
          <button class="theme-toggle" type="button" :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'" :title="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'" @click="$emit('toggleTheme')"><Sun v-if="theme === 'dark'" :size="19" aria-hidden="true" /><Moon v-else :size="19" aria-hidden="true" /></button>
          <AccountMenu v-if="user" :user="user" />
          <button class="menu-toggle" type="button" :aria-expanded="menuOpen" aria-controls="navigation" :aria-label="menuOpen ? 'Close menu' : 'Open menu'" @click="$emit('toggleMenu')"><X v-if="menuOpen" :size="20" aria-hidden="true" /><Menu v-else :size="20" aria-hidden="true" /></button>
        </div>
      </div>
    </header>
</template>
