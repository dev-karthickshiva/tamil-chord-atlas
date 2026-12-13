import { onMounted, onUnmounted, shallowRef } from 'vue'

export function usePwa() {
  const updateReady = shallowRef(false)
  const offline = shallowRef(!navigator.onLine)
  let registration
  let applying = false
  const connectivity = () => { offline.value = !navigator.onLine }
  const controllerChanged = () => { if (applying) window.location.reload() }
  function observe(worker) {
    if (!worker) return
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) updateReady.value = true
    })
  }
  async function applyUpdate() {
    if (!registration?.waiting) return
    applying = true
    registration.waiting.postMessage('SKIP_WAITING')
  }
  onMounted(async () => {
    window.addEventListener('online', connectivity)
    window.addEventListener('offline', connectivity)
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.addEventListener('controllerchange', controllerChanged)
    try {
      registration = await navigator.serviceWorker.register('/sw.js')
      if (registration.waiting && navigator.serviceWorker.controller) updateReady.value = true
      observe(registration.installing)
      registration.addEventListener('updatefound', () => observe(registration.installing))
    } catch (error) { console.warn('Offline support could not be started:', error) }
  })
  onUnmounted(() => {
    window.removeEventListener('online', connectivity)
    window.removeEventListener('offline', connectivity)
    navigator.serviceWorker?.removeEventListener('controllerchange', controllerChanged)
  })
  return { updateReady, offline, applyUpdate }
}
