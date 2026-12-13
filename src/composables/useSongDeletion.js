import { shallowRef } from 'vue'
import { deleteSong } from '../services/songs'

export function useSongDeletion() {
  const deleting = shallowRef('')
  const deleteError = shallowRef('')
  async function removeSong(song) {
    if (deleting.value || !window.confirm(`Delete “${song.title}”? This cannot be undone. The public catalog will refresh with the next site build.`)) return
    deleting.value = song.id
    deleteError.value = ''
    try {
      await deleteSong(song.id)
      return true
    } catch (failure) {
      console.error('Unable to delete song:', failure)
      deleteError.value = 'Unable to delete the song. Check your connection and try again.'
    } finally {
      deleting.value = ''
    }
  }
  return { deleting, deleteError, removeSong }
}
