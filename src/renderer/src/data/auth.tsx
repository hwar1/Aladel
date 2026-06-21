import { createContext, useContext, useState, ReactNode, useCallback } from 'react'
import { useData } from './store'

interface AuthValue {
  user: string | null
  login: (username: string, password: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const { db } = useData()
  const [user, setUser] = useState<string | null>(null)

  const login = useCallback(
    (username: string, password: string) => {
      const found = db.users.find(
        (u) => u.username === username.trim() && u.password === password
      )
      if (found) {
        setUser(found.displayName)
        return true
      }
      return false
    },
    [db.users]
  )

  const logout = useCallback(() => setUser(null), [])

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
