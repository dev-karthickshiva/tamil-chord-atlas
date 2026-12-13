import { initializeApp } from 'firebase/app'
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'
import { getAuth, connectAuthEmulator } from 'firebase/auth'

const app = initializeApp({
  apiKey: 'AIzaSyDUDQyDd1AcQRdiBiOBTmzEsKfZzxl_Uo0',
  authDomain: 'tamil-chord-atlas.firebaseapp.com',
  projectId: 'tamil-chord-atlas',
  appId: '1:886736374457:web:463ec12e7d3eba8bbee968',
})

export const auth = getAuth(app)
if (import.meta.env.VITE_AUTH_EMULATOR === 'true') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
}

export const db = getFirestore(app, 'catalog')
if (import.meta.env.VITE_FIRESTORE_EMULATOR === 'true') {
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
