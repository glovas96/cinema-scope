import { db } from '@/lib/firebase'

const COLLECTION = 'favorites'

const wrap =
  (fn, message) =>
  async (...args) => {
    try {
      return { success: true, data: await fn(...args) }
    } catch (error) {
      console.error(message, error)
      return { success: false, error }
    }
  }

const loadFromFirestore = async (userId) => {
  const ref = db.collection(COLLECTION).doc(userId)
  const snap = await ref.get()
  return snap.exists ? snap.data().movies || [] : []
}

const saveToFirestore = async (userId, movies) => {
  const ref = db.collection(COLLECTION).doc(userId)
  await ref.set({ movies })
}

export const FavoritesService = {
  async loadFavorites(userId) {
    if (!userId) return { success: false, error: new Error('Missing user') }

    const result = await wrap(loadFromFirestore, 'loadFavorites failed')(userId)
    return {
      success: result.success,
      movies: result.success ? result.data : [],
      error: result.error,
    }
  },

  async saveFavorites(userId, movies) {
    if (!userId) return { success: false, error: new Error('Missing user') }

    const result = await wrap(saveToFirestore, 'saveFavorites failed')(userId, movies)
    return { success: result.success, error: result.error }
  },
}