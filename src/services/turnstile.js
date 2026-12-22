let sdkPromise

export function loadTurnstile() {
  if (sdkPromise) return sdkPromise
  sdkPromise = new Promise((resolve, reject) => {
    const ready = () => {
      if (!window.turnstile?.render) return reject(new Error('Turnstile could not be loaded'))
      resolve(window.turnstile)
    }
    if (window.turnstile?.render) return ready()
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.onload = ready
    script.onerror = () => { script.remove(); reject(new Error('Turnstile could not be loaded')) }
    document.head.appendChild(script)
  }).catch(error => { sdkPromise = undefined; throw error })
  return sdkPromise
}
