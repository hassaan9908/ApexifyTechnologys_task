import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const raw = localStorage.getItem('mini-social:user')
    if (raw) setUser(JSON.parse(raw))
  }, [])

  const value = useMemo(() => ({
    user,
    async login(username) {
      const res = await api('/auth/login', { method: 'POST', body: { username } })
      setUser(res)
      localStorage.setItem('mini-social:user', JSON.stringify(res))
      return res
    },
    logout() {
      setUser(null)
      localStorage.removeItem('mini-social:user')
    }
  }), [user])

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}


