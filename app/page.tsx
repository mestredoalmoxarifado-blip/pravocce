'use client'
import React from 'react'
import Login from '../components/Login'
import Gallery from '../components/Gallery'

export default function Page() {
  const [auth, setAuth] = React.useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pv_auth') || 'null')
    } catch { return null }
  })

  React.useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === 'pv_auth') {
        setAuth(JSON.parse(localStorage.getItem('pv_auth') || 'null'))
      }
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [])

  if (!auth) return <Login onLogin={(u) => setAuth(u)} />
  return <Gallery user={auth} onLogout={() => { localStorage.removeItem('pv_auth'); setAuth(null) }} />
}
