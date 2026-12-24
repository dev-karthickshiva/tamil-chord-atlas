<script setup>
import { computed, onMounted, onUnmounted, shallowRef } from 'vue'
import { sendEmailVerification } from 'firebase/auth'
import { requestAdminEmail } from '../services/firebase'
import { exactTitleMatches, rankSongMatches } from '../songSearch'
import { songPath } from '../seo'
import { loadTurnstile } from '../services/turnstile'

const props = defineProps(['songs', 'loading', 'error', 'user', 'admin'])
const title = shallowRef('')
const film = shallowRef('')
const email = shallowRef('')
const token = shallowRef('')
const widgetReady = shallowRef(false)
const busy = shallowRef(false)
const message = shallowRef('')
const serverMatches = shallowRef([])
const requests = shallowRef([])
const inboxError = shallowRef('')
const inboxLoading = shallowRef(false)
const needsVerification = shallowRef(false)
const sendingVerification = shallowRef(false)
const verificationMessage = shallowRef('')
const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim()
const requestUrl = import.meta.env.VITE_REQUEST_API_URL?.trim()
const captchaProblem = shallowRef('')
const captchaContainer = shallowRef(null)
const matches = computed(() => serverMatches.value.length ? serverMatches.value : exactTitleMatches(props.songs, title.value))
const suggestions = computed(() => title.value.trim().length > 2 ? rankSongMatches(props.songs, title.value).filter(song => !matches.value.includes(song)).slice(0, 5) : [])
let widget
function verificationError() {
  token.value = ''
  captchaProblem.value = 'Verification is unavailable. Retry verification to continue.'
}
function renderWidget() {
  if (!siteKey || !captchaContainer.value || widget !== undefined) return
  try {
    widget = window.turnstile.render(captchaContainer.value, {
      sitekey: siteKey,
      action: 'song_request',
      callback: value => { token.value = value; captchaProblem.value = '' },
      'expired-callback': () => { token.value = ''; captchaProblem.value = 'Verification expired. Retry verification to continue.' },
      'error-callback': verificationError,
      'timeout-callback': verificationError,
    })
    widgetReady.value = widget !== undefined
  } catch { verificationError() }
}
async function loadWidget() {
  if (!siteKey || !requestUrl || !captchaContainer.value) return
  try {
    await loadTurnstile()
    if (captchaContainer.value) renderWidget()
  } catch {
    if (captchaContainer.value) verificationError()
  }
}
function retryVerification() {
  token.value = ''
  captchaProblem.value = ''
  if (widget !== undefined && window.turnstile) {
    try { window.turnstile.reset(widget) } catch { verificationError() }
  } else loadWidget()
}
async function loadInbox() {
  if (!props.user || inboxLoading.value) return
  if (props.user.email !== requestAdminEmail) {
    inboxError.value = 'Sign in with the administrator account to view requests.'
    return
  }
  inboxLoading.value = true
  inboxError.value = ''
  try {
    const { token: idToken, claims } = await props.user.getIdTokenResult(true)
    needsVerification.value = claims.email_verified !== true
    if (needsVerification.value) return
    if (!requestUrl) throw new Error('Request service unavailable')
    const response = await fetch(requestUrl, { headers: { Authorization: 'Bearer ' + idToken } })
    if (response.status === 403) {
      inboxError.value = 'The request service denied access to the inbox.'
      return
    }
    if (!response.ok) throw new Error('Unable to load requests')
    requests.value = (await response.json()).requests
  } catch {
    inboxError.value = 'Unable to load requests right now. Try again in a moment.'
  } finally {
    inboxLoading.value = false
  }
}
async function sendVerification() {
  if (sendingVerification.value) return
  sendingVerification.value = true
  verificationMessage.value = ''
  try {
    await sendEmailVerification(props.user)
    verificationMessage.value = 'Check your inbox for the verification link, then select Check verification.'
  } catch {
    verificationMessage.value = 'Unable to send the verification email. Try again in a moment.'
  } finally {
    sendingVerification.value = false
  }
}
onMounted(() => {
  if (props.admin) loadInbox()
  else loadWidget()
})
onUnmounted(() => {
  if (widget !== undefined) window.turnstile?.remove(widget)
})
async function submit() {
  if (!requestUrl || busy.value || !widgetReady.value || matches.value.length || props.loading || props.error) return
  let responseToken = token.value
  try { responseToken ||= window.turnstile.getResponse(widget) } catch { /* The widget may still be solving. */ }
  if (!responseToken) {
    message.value = 'Complete the verification, then try again.'
    return
  }
  busy.value = true
  message.value = ''
  try {
    const response = await fetch(requestUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: title.value.trim(), film: film.value.trim(), email: email.value.trim(), token: responseToken }) })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Unable to submit your request.')
    if (result.matches?.length) { serverMatches.value = result.matches; message.value = 'This song is already in the catalog.' }
    else { message.value = 'Thank you! Your song request has been received.'; title.value = ''; film.value = ''; email.value = '' }
  } catch (error) { message.value = error.message || 'Unable to submit your request. Please try again.' }
  finally { busy.value = false; if (captchaContainer.value) retryVerification() }
}
</script>

<template>
  <main class="wrap main-content request-page">
    <div class="page-heading"><div><h1>{{ admin ? 'Song requests' : 'Request a song' }}</h1><p>{{ admin ? 'Requests from the community.' : 'Looking for a chord sheet? Tell us what you would like to play.' }}</p></div></div>
    <template v-if="admin">
      <p v-if="!user">Sign in with the administrator account to view requests. <a href="/#login">Login</a></p>
      <template v-else-if="needsVerification">
        <p>Verify {{ user.email }} to view song requests.</p>
        <button class="text-button" type="button" :disabled="sendingVerification || inboxLoading" @click="sendVerification">Send verification email</button>
        <button class="text-button" type="button" :disabled="sendingVerification || inboxLoading" @click="loadInbox">Check verification</button>
        <p v-if="verificationMessage" role="status">{{ verificationMessage }}</p>
      </template>
      <p v-else-if="inboxLoading" role="status">Loading requests…</p>
      <p v-else-if="inboxError" role="alert">{{ inboxError }}</p>
      <p v-else-if="!requests.length">No requests found.</p>
      <ul v-else class="request-list"><li v-for="item in requests" :key="item.id"><strong>{{ item.title }}</strong><span v-if="item.film"> · {{ item.film }}</span><p v-if="item.email">{{ item.email }}</p><p>{{ new Date(item.createdAt).toLocaleString() }}</p></li></ul>
      <p v-if="needsVerification && inboxError" role="alert">{{ inboxError }}</p>
    </template>
    <form v-else class="request-form" @submit.prevent="submit">
      <label for="request-title">Song title</label><input id="request-title" v-model="title" maxlength="150" required @input="serverMatches = []; message = ''" />
      <div v-if="matches.length" class="matches" role="status"><strong>This song is already in the catalog:</strong><ul><li v-for="song in matches" :key="song.id"><a :href="songPath(song.id)">{{ song.title }}</a><span v-if="song.film"> · {{ song.film }}</span></li></ul></div>
      <div v-else-if="suggestions.length" class="matches"><strong>Similar songs in the catalog:</strong><ul><li v-for="song in suggestions" :key="song.id"><a :href="songPath(song.id)">{{ song.title }}</a><span v-if="song.film"> · {{ song.film }}</span></li></ul></div>
      <label for="request-film">Film or album <span>(optional)</span></label><input id="request-film" v-model="film" maxlength="150" />
      <label for="request-email">Email <span>(optional)</span></label><input id="request-email" v-model="email" type="email" maxlength="254" autocomplete="email" /><p class="hint">Share your email if you would like us to contact you about this request.</p>
      <p v-if="loading">Checking the catalog…</p><p v-else-if="error" role="alert">The catalog is unavailable. Please try again when you are connected.</p>
      <div v-if="siteKey && requestUrl" ref="captchaContainer" id="request-captcha"></div><p v-else role="status">Requests are temporarily unavailable.</p>
      <div v-if="captchaProblem">
        <p role="status">{{ captchaProblem }}</p>
        <button type="button" :disabled="busy" @click="retryVerification">Retry verification</button>
      </div>
      <p v-if="message" role="status">{{ message }}</p>
      <button type="submit" :disabled="busy || !widgetReady || !!captchaProblem || matches.length > 0 || loading || !!error">{{ busy ? 'Sending…' : 'Send request' }}</button>
    </form>
  </main>
</template>

<style scoped>
.request-page { padding-bottom: 80px; }.request-form { max-width: 640px; padding: clamp(24px,4vw,42px); background: #fff; border: 1px solid #dce2d8; }.request-form label { display:block; font-size:14px; font-weight:700; margin: 20px 0 8px; }.request-form label:first-child { margin-top:0; }.request-form label span,.hint { font-weight:400; font-size:13px; }.request-form input { width:100%; padding:13px; border:1px solid #b8c2b5; background:#fbfaf5; color:inherit; font:inherit; }.request-form button { margin-top:24px; padding:14px 20px; border:0; background:#304e3c; color:white; font-weight:700; cursor:pointer; }.request-form button:disabled { opacity:.5; cursor:not-allowed; }.matches { margin-top:18px; padding:16px; background:#e7ecdf; }.matches ul { margin-bottom:0; }.request-list { padding:0; list-style:none; max-width:700px; }.request-list li { padding:20px; border-bottom:1px solid #b8c2b5; }.request-list p { margin:8px 0 0; }.hint { color:#526357; } :global([data-theme='dark'] .request-form) { background:#243329; border-color:#405344; } :global([data-theme='dark'] .request-form input) { background:#19271e; border-color:#829584; color:#edf2e8; } :global([data-theme='dark'] .matches) { background:#304337; } :global([data-theme='dark'] .hint) { color:#c0cdbd; }
</style>
