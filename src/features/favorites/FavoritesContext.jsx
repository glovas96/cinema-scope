import { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { FavoritesService } from '@/features/favorites/FavoritesService'

const FavoritesContext = createContext()

const byId = (id) => (m) => m.imdbID === id

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([])
  const { user } = useAuth()
  const initialSave = useRef(true)
  const saveQueueRef = useRef({ pending: null, running: false })
  const [favoritesError, setFavoritesError] = useState(null)

  useEffect(() => {
    if (!user) {
      initialSave.current = true
      const cancel = setTimeout(() => setFavorites([]), 0)
      return () => clearTimeout(cancel)
    }

    initialSave.current = true
    const load = async () => {
      const { success, movies, error } = await FavoritesService.loadFavorites(user.uid)
      if (success) {
        setFavorites(movies)
        setFavoritesError(null)
      } else {
        setFavoritesError(error)
      }
    }

    load()
  }, [user])

  useEffect(() => {
    if (!user) return
    if (initialSave.current) {
      initialSave.current = false
      return
    }

    saveQueueRef.current.pending = favorites

    const runQueue = async () => {
      if (saveQueueRef.current.running) return
      saveQueueRef.current.running = true
      try {
        while (saveQueueRef.current.pending) {
          const nextBatch = saveQueueRef.current.pending
          saveQueueRef.current.pending = null
          const { success, error } = await FavoritesService.saveFavorites(user.uid, nextBatch)
          if (!success) {
            setFavoritesError(error)
          } else {
            setFavoritesError(null)
          }
        }
      } finally {
        saveQueueRef.current.running = false
      }
    }

    runQueue()
  }, [favorites, user])

  const addFavorite = useCallback(
    (movie) => {
      if (!user || !movie?.imdbID) return

      setFavorites((prev) => {
        if (prev.some(byId(movie.imdbID))) return prev
        return [...prev, movie]
      })
    },
    [user]
  )

  const removeFavorite = useCallback(
    (id) => {
      if (!user) return
      setFavorites((prev) => prev.filter((m) => m.imdbID !== id))
    },
    [user]
  )

  const value = useMemo(
    () => ({
      favorites: user ? favorites : [],
      addFavorite,
      removeFavorite,
      error: favoritesError,
    }),
    [favorites, user, addFavorite, removeFavorite, favoritesError]
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider')
  return ctx
}