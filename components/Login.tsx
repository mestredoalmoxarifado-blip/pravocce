'use client'
import React from 'react'

export default function Login({ onLogin }: { onLogin: (u: any) => void }) {
  const [user, setUser] = React.useState('')
  const [pass, setPass] = React.useState('')
  const [mode, setMode] = React.useState<'login'|'register'>('login')
  const [regUser, setRegUser] = React.useState('')
  const [regPass, setRegPass] = React.useState('')
  const [notice, setNotice] = React.useState('')

  React.useEffect(() => {
    const existing = localStorage.getItem('pv_users')
    if (!existing) {
      const base = [
        { user: 'guest', pass: 'guest123', role: 'viewer' }
      ]
      localStorage.setItem('pv_users', JSON.stringify(base))
      setNotice('Bem-vindo! Crie uma conta para começar a adicionar suas lembranças.')
    }
  }, [])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    const users = JSON.parse(localStorage.getItem('pv_users') || '[]')
    const found = users.find((u: any) => u.user === user && u.pass === pass)
    if (found) {
      const payload = { user: found.user, role: found.role }
      localStorage.setItem('pv_auth', JSON.stringify(payload))
      onLogin(payload)
    } else {
      alert('Credenciais inválidas')
    }
  }

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    if (!regUser || !regPass) return alert('Preencha usuário e senha')
    const users = JSON.parse(localStorage.getItem('pv_users') || '[]')
    if (users.find((u: any) => u.user === regUser)) return alert('Usuário já existe')
    users.push({ user: regUser, pass: regPass, role: 'viewer' })
    localStorage.setItem('pv_users', JSON.stringify(users))
    setNotice('Usuário criado com sucesso. Agora faça login.')
    setMode('login')
  }

  return (
    <div className="login-root">
      <div className="panel" style={{maxWidth:480}}>
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:10}}>
          <img src="/pngpv.png" alt="logo" style={{height:84}} />
          <h2 style={{margin:0}}>Pra Você</h2>
          <p style={{margin:0,color:'var(--subtext)'}}>Guarde lembranças com fotos, áudios e legendas</p>
        </div>
        <div style={{marginTop:18}}>
          {mode === 'login' ? (
            <form onSubmit={handleLogin} style={{display:'flex',flexDirection:'column',gap:10}}>
              <input placeholder="Usuário" value={user} onChange={e=>setUser(e.target.value)} style={{padding:12,borderRadius:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'var(--text)'}} />
              <input placeholder="Senha" type="password" value={pass} onChange={e=>setPass(e.target.value)} style={{padding:12,borderRadius:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'var(--text)'}} />
              <div style={{display:'flex',gap:10,marginTop:6}}>
                <button className="btnSmall" type="submit">Entrar</button>
                <button type="button" className="btnSmall" onClick={()=>setMode('register')}>Cadastrar</button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} style={{display:'flex',flexDirection:'column',gap:10}}>
              <input placeholder="Novo usuário" value={regUser} onChange={e=>setRegUser(e.target.value)} style={{padding:12,borderRadius:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'var(--text)'}} />
              <input placeholder="Senha" type="password" value={regPass} onChange={e=>setRegPass(e.target.value)} style={{padding:12,borderRadius:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'var(--text)'}} />
              <div style={{display:'flex',gap:10,marginTop:6}}>
                <button className="btnSmall" type="submit">Criar</button>
                <button type="button" className="btnSmall" onClick={()=>setMode('login')}>Voltar</button>
              </div>
            </form>
          )}
        </div>
        {notice && <p style={{marginTop:12,color:'var(--subtext)'}}>{notice}</p>}
      </div>
    </div>
  )
}
