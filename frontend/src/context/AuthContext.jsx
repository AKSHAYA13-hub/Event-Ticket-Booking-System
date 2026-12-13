import { createContext, useContext, useEffect, useState } from 'react'
import { api, SESSION_EXPIRED, TOKEN_KEY } from '../api/client'

export const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)))

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED, logout)
    if (localStorage.getItem(TOKEN_KEY)) {
      api.me().then(setUser).catch(logout).finally(() => setLoading(false))
    }
    return () => window.removeEventListener(SESSION_EXPIRED, logout)
  }, [])

  const login = async (email, password) => {
    const { access_token } = await api.login(email, password)
    localStorage.setItem(TOKEN_KEY, access_token)
    setUser(await api.me())
  }

  const register = async (details) => {
    await api.register(details)
    await login(details.email, details.password)
  }

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
}
