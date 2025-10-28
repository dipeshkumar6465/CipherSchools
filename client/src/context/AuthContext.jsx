import React, { createContext, useState, useEffect } from 'react'

export const AuthContext = createContext()

export function AuthProvider({ children }){
  const [token, setToken] = useState(() => localStorage.getItem('cipher_token'))
  const [email, setEmail] = useState(() => localStorage.getItem('cipher_email'))

  useEffect(() => {
    if (token) localStorage.setItem('cipher_token', token)
    else localStorage.removeItem('cipher_token')
  }, [token])

  useEffect(() => {
    if (email) localStorage.setItem('cipher_email', email)
    else localStorage.removeItem('cipher_email')
  }, [email])

  const setAuth = ({ token: t, email: e }) => { setToken(t); setEmail(e || '') }
  const logout = () => { setToken(null); setEmail(null) }

  return <AuthContext.Provider value={{ token, email, setAuth, logout }}>{children}</AuthContext.Provider>
}
