import React, { useState, useContext } from 'react'
import Modal from './Modal'
import { AuthContext } from '../context/AuthContext'
import { useToasts } from './Toasts'

export default function AuthModal({ open, onClose }){
  const { setAuth } = useContext(AuthContext)
  const { addToast } = useToasts()
  const [mode, setMode] = useState('login') // 'login' or 'register'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    setError('')
    if (!email || !password) return setError('Email and password required')
    setLoading(true)
    try{
      const url = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const payload = await res.json()
      if (!res.ok) throw new Error(payload.error || 'Auth failed')
      const token = payload.token
      setAuth({ token, email })
      addToast(mode === 'login' ? 'Logged in' : 'Registered and logged in')
      onClose()
    }catch(err){
      setError(err.message || 'Request failed')
    }finally{ setLoading(false) }
  }

  return (
    <Modal open={open} title={mode === 'login' ? 'Login' : 'Register'} onClose={onClose}>
      <div style={{display:'flex', gap:8, marginBottom:12}}>
        <button onClick={() => setMode('login')} disabled={mode==='login'}>Login</button>
        <button onClick={() => setMode('register')} disabled={mode==='register'}>Register</button>
      </div>
      <div style={{display:'flex', flexDirection:'column', gap:8}}>
        <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        {error && <div style={{color:'crimson'}}>{error}</div>}
        <div style={{display:'flex', gap:8}}>
          <button onClick={submit} disabled={loading}>{loading ? 'Please wait...' : (mode === 'login' ? 'Login' : 'Register')}</button>
          <button onClick={onClose} disabled={loading}>Cancel</button>
        </div>
      </div>
    </Modal>
  )
}
