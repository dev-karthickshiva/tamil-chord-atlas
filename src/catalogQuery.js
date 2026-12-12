import { collection, orderBy, query } from 'firebase/firestore'

// Keep the public HTML snapshot and live catalog in the same order.
export function catalogQuery(db) {
  return query(collection(db, 'songs'), orderBy('submittedAt', 'desc'))
}
