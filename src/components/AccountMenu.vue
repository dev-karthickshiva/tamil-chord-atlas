<script setup>
import { computed, onMounted, onUnmounted, shallowRef, useTemplateRef } from 'vue'
import { signOut } from 'firebase/auth'
import { auth } from '../services/firebase'
import { ChevronDown, LogOut } from '@lucide/vue'

const props = defineProps({ user: { type: Object, required: true } })
const open = shallowRef(false)
const loading = shallowRef(false)
const error = shallowRef('')
const account = useTemplateRef('account')
const trigger = useTemplateRef('trigger')
const name = computed(() => props.user.displayName || props.user.email || 'Account')
const initial = computed(() => name.value.trim().charAt(0).toLocaleUpperCase() || '♪')

function dismiss(event) {
  if (!account.value?.contains(event.target)) open.value = false
}
function handleKeydown(event) {
  if (event.key === 'Escape' && open.value) {
    open.value = false
    trigger.value?.focus()
  }
}
onMounted(() => {
  document.addEventListener('pointerdown', dismiss)
  document.addEventListener('keydown', handleKeydown)
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', dismiss)
  document.removeEventListener('keydown', handleKeydown)
})
async function logout() {
  loading.value = true
  error.value = ''
  try { await signOut(auth) }
  catch { error.value = 'Unable to sign out. Please try again.' }
  finally { loading.value = false }
}
</script>

<template>
  <div ref="account" class="account">
    <button ref="trigger" class="account-trigger" type="button" :aria-expanded="open" aria-controls="account-panel" :aria-label="`Account menu for ${name}`" @click="open = !open">
      <span class="account-avatar" aria-hidden="true">{{ initial }}</span>
      <span class="account-name">{{ name }}</span>
      <ChevronDown class="account-chevron" :size="16" :stroke-width="2" aria-hidden="true" />
    </button>
    <div v-if="open" id="account-panel" class="account-panel">
      <p class="account-label">SIGNED IN AS</p>
      <p class="account-identity">{{ name }}</p>
      <p v-if="user.displayName && user.email" class="account-email">{{ user.email }}</p>
      <p v-if="error" class="account-error" role="alert">{{ error }}</p>
      <button class="account-signout" type="button" :disabled="loading" @click="logout">{{ loading ? 'Signing out…' : 'Sign out' }} <LogOut :size="16" aria-hidden="true" /></button>
    </div>
  </div>
</template>

<style scoped>
.account { position: relative; flex-shrink: 0; }
.account-trigger { display: flex; align-items: center; gap: 9px; max-width: 180px; min-height: 44px; padding: 4px 10px 4px 4px; border: 1px solid #dce2d8; border-radius: 24px; background: transparent; color: #304e3c; cursor: pointer; }
.account-trigger:hover, .account-trigger[aria-expanded='true'] { background: #e7ecdf; }
.account-avatar { display: grid; place-items: center; flex: 0 0 34px; height: 34px; border-radius: 50%; background: #304e3c; color: #fff; font-weight: 700; font-size: 13px; }
.account-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 700; }
.account-chevron { flex-shrink: 0; color: #718475; transition: transform .2s; }
.account-trigger[aria-expanded='true'] .account-chevron { transform: rotate(180deg); }
.account-panel { position: absolute; z-index: 10; top: calc(100% + 10px); right: 0; width: min(270px, calc(100vw - 36px)); padding: 20px; background: #fbfaf5; color: #26362b; border: 1px solid #dce2d8; box-shadow: 0 12px 30px #263d2d20; }
.account-label { margin: 0 0 8px; color: #657568; font-size: 9px; font-weight: 700; letter-spacing: .16em; }
.account-identity, .account-email { margin: 0; overflow-wrap: anywhere; font-size: 13px; line-height: 1.5; }
.account-identity { font-weight: 700; }
.account-email { color: #657568; margin-top: 3px; }
.account-error { color: #93553b; font-size: 12px; line-height: 1.5; }
.account-signout { display: flex; justify-content: space-between; width: 100%; margin-top: 16px; padding: 12px 0 0; border: 0; border-top: 1px solid #dce2d8; background: transparent; color: #304e3c; font-weight: 700; font-size: 13px; text-align: left; cursor: pointer; }
.account-signout:disabled { opacity: .65; cursor: wait; }
:global([data-theme='dark'] .account-trigger) { border-color: #526356; color: #edf2e8; }
:global([data-theme='dark'] .account-name), :global([data-theme='dark'] .account-chevron) { color: #edf2e8; }
:global([data-theme='dark'] .account-trigger:hover), :global([data-theme='dark'] .account-trigger[aria-expanded='true']) { background: #304337; }
:global([data-theme='dark'] .account-avatar) { background: #d2ddce; color: #19271e; }
@media (max-width: 900px) { .account-name { display: none; } }
@media (max-width: 700px) { .account-trigger { width: 44px; height: 44px; justify-content: center; border: 0; padding: 0; } .account-chevron { display: none; } }
</style>
