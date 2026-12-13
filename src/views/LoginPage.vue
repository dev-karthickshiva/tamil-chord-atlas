<script setup>
import MusicLoader from '../components/MusicLoader.vue'
import { ArrowUpRight, HeartHandshake, Sparkles } from '@lucide/vue'
import { onMounted, onUnmounted, shallowRef } from 'vue'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from '../services/firebase'

const email = shallowRef('')
const password = shallowRef('')
const user = shallowRef(null)
const loading = shallowRef(false)
const checking = shallowRef(true)
const message = shallowRef('')
let unsubscribe

onMounted(() => {
  unsubscribe = onAuthStateChanged(auth, currentUser => {
    user.value = currentUser
    checking.value = false
  })
})
onUnmounted(() => unsubscribe?.())

async function login() {
  loading.value = true
  message.value = ''
  try {
    await signInWithEmailAndPassword(auth, email.value.trim(), password.value)
    password.value = ''
  } catch (error) {
    message.value = error.code === 'auth/too-many-requests'
      ? 'Too many attempts. Please try again later.'
      : error.code === 'auth/network-request-failed'
        ? 'Unable to connect. Please check your internet connection.'
        : 'Unable to sign in. Please check your email and password.'
  } finally {
    loading.value = false
  }
}

async function logout() {
  loading.value = true
  message.value = ''
  try { await signOut(auth) } catch { message.value = 'Unable to sign out. Please try again.' }
  finally { loading.value = false }
}
</script>

<template>
  <main class="wrap main-content login-page">
    <div class="page-heading">
      <div>
        <div class="section-label">WELCOME BACK <Sparkles :size="12" aria-hidden="true" /></div>
        <h1>Login to <em>the atlas.</em></h1>
        <p>Sign in to your account and keep the music going.</p>
      </div>
    </div>

    <div class="login-layout">
      <MusicLoader v-if="checking" class="login-form">Checking your session…</MusicLoader>
      <div v-else-if="user" class="login-form">
        <h2>You're signed in</h2>
        <p>Signed in as {{ user.email }}.</p>
        <p v-if="message" class="login-feedback" role="alert">{{ message }}</p>
        <button type="button" :disabled="loading" @click="logout">{{ loading ? 'Signing out…' : 'Sign out' }}</button>
      </div>
      <form v-else class="login-form" @submit.prevent="login" @input="message = ''">
        <h2>Login</h2>
        <label for="login-email">Email address</label>
        <input id="login-email" v-model="email" type="email" name="email" autocomplete="username" placeholder="you@example.com" required />
        <label for="login-password">Password</label>
        <input id="login-password" v-model="password" type="password" name="password" autocomplete="current-password" required />
        <p v-if="message" class="login-feedback" role="alert">{{ message }}</p>
        <button type="submit" :disabled="loading">{{ loading ? 'Signing in…' : 'Login' }} <ArrowUpRight :size="16" aria-hidden="true" /></button>
      </form>
      <aside class="invite-card">
        <HeartHandshake class="invite-icon" :size="28" aria-hidden="true" />
        <p class="section-label">A NOTE ON ACCOUNTS</p>
        <h2>Better together,<br /><em>by invitation.</em></h2>
        <p>New users can be added by invitation only. If you’d like to join, please reach out to an existing member.</p>
      </aside>
    </div>
  </main>
</template>

<style scoped>
.login-page { padding-bottom: 80px; }
.login-layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 32px; max-width: 880px; align-items: start; }
.login-form { background: #fff; border: 1px solid #dce2d8; padding: clamp(24px, 4vw, 42px); }
.login-form h2, .invite-card h2 { font: 400 30px/1.15 'Lora', Georgia, serif; margin: 0 0 26px; }
.login-form label { display: block; font-size: 13px; font-weight: 700; margin-bottom: 8px; }
.login-form input { display: block; width: 100%; min-height: 46px; padding: 13px; margin-bottom: 22px; border: 1px solid #b8c2b5; background: #fbfaf5; color: inherit; font: inherit; font-size: 16px; }
.login-form input::placeholder { color: #6e7c70; opacity: 1; }
.login-form button { display: flex; justify-content: space-between; width: 100%; border: 0; background: #304e3c; color: #fff; padding: 14px 17px; font-weight: 700; cursor: pointer; }
.login-form button:hover { background: #41634b; }
.login-form button:disabled { opacity: .65; cursor: wait; }
.login-feedback { color: #93553b; font-size: 13px; line-height: 1.5; }
.invite-card { background: #e7ecdf; padding: 30px; }
.invite-icon { display: block; color: #a96d50; font-size: 28px; margin-bottom: 28px; }
.invite-card h2 { margin: 16px 0; font-size: 27px; }
.invite-card h2 em { color: #aa684c; font-weight: 400; }
.invite-card > p:last-child { color: #596c5c; font-size: 13px; line-height: 1.8; margin-bottom: 0; }
:global([data-theme='dark'] .login-form) { background: #243329; border-color: #405344; }
:global([data-theme='dark'] .login-form input) { background: #19271e; border-color: #829584; color: #edf2e8; }
:global([data-theme='dark'] .login-form input::placeholder) { color: #aebcaf; }
:global([data-theme='dark'] .login-form button) { background: #d2ddce; color: #19271e; }
:global([data-theme='dark'] .login-form button:hover) { background: #e5e9de; }
:global([data-theme='dark'] .invite-card) { background: #304337; }
:global([data-theme='dark'] .invite-card > p:last-child) { color: #c0cdbd; }
:global([data-theme='dark'] .invite-card h2 em), :global([data-theme='dark'] .login-feedback) { color: #e1a487; }
@media (max-width: 650px) { .login-layout { grid-template-columns: 1fr; gap: 16px; } .login-page { padding-bottom: 48px; } }
</style>
