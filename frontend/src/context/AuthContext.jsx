import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

const STORAGE_USER = 'user'
const STORAGE_TOKEN = 'token'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_USER)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN))

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_TOKEN)
    localStorage.removeItem(STORAGE_USER)
    setToken(null)
    setUser(null)
  }, [])

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password })
    const u = {
      id: data.userId,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    }
    localStorage.setItem(STORAGE_TOKEN, data.token)
    localStorage.setItem(STORAGE_USER, JSON.stringify(u))
    setToken(data.token)
    setUser(u)
    return u
  }, [])

  const register = useCallback(async (payload) => {
    await api.post('/api/auth/register', payload)
  }, [])

  const hasRole = useCallback(
    (...roles) => {
      if (!user?.role) return false
      return roles.includes(user.role)
    },
    [user]
  )

  const value = useMemo(
    () => ({
      user,
      token,
      login,
      logout,
      register,
      hasRole,
      isAuthenticated: !!token && !!user,
    }),
    [user, token, login, logout, register, hasRole]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
