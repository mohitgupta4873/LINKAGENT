import { useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

type Props = { token: string | null, onToken: (t: string|null) => void }

export function Auth({ token, onToken }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [me, setMe] = useState<{email:string}|null>(null)

  async function doSignup() {
    setLoading(true)
    try {
      const { data } = await axios.post(`${API}/auth/signup`, { email, password })
      onToken(data.access_token)
      const meRes = await axios.get(`${API}/auth/me`, { headers: { Authorization: `Bearer ${data.access_token}` } })
      setMe(meRes.data)
    } finally {
      setLoading(false)
    }
  }

  async function doLogin() {
    setLoading(true)
    try {
      const form = new URLSearchParams()
      form.set('username', email)
      form.set('password', password)
      const { data } = await axios.post(`${API}/auth/login`, form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
      onToken(data.access_token)
      const meRes = await axios.get(`${API}/auth/me`, { headers: { Authorization: `Bearer ${data.access_token}` } })
      setMe(meRes.data)
    } finally {
      setLoading(false)
    }
  }

  function logout() { onToken(null); setMe(null) }

  return (
    <section className="card p-6">
      <div className="mb-4 text-lg font-semibold">Authentication</div>
      {token ? (
        <div className="flex items-center justify-between">
          <div className="text-slate-300">Logged in as {me?.email ?? email}</div>
          <button className="btn-primary" onClick={logout}>Logout</button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input className="input" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          <div className="sm:col-span-2 flex gap-3">
            <button disabled={loading} className="btn-primary" onClick={doSignup}>Sign up</button>
            <button disabled={loading} className="btn-primary" onClick={doLogin}>Log in</button>
          </div>
        </div>
      )}
    </section>
  )
}


