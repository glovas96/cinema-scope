import { createContext, useContext, useEffect, useState } from 'react'
import { auth } from '@/lib/firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    const unsub = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser)
      setLoading(false)
    })

    return () => unsub()
  }, [])

  const logout = async () => {
    setLoading(true)
    setError(null)

    try {
      await auth.signOut()
      setUser(null)
    } catch (logoutError) {
      console.error('Logout failed', logoutError)
      setError(logoutError)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}