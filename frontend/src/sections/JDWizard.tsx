import { useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

type Props = { token: string }

export function JDWizard({ token }: Props) {
  const [role, setRole] = useState('')
  const [requirements, setRequirements] = useState('')
  const [jd, setJd] = useState('')
  const [status, setStatus] = useState<'INIT'|'DRAFTED'|'APPROVED'>('INIT')
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(false)

  async function draft() {
    setLoading(true)
    try {
      const { data } = await axios.post(`${API}/jd/draft`, { role_request: role, requirements }, { headers: { Authorization: `Bearer ${token}` } })
      setJd(data.jd_draft)
      setStatus(data.status)
    } finally { setLoading(false) }
  }

  async function iterate(action: 'approve'|'regenerate'|'edit') {
    if (action === 'approve') {
      setStatus('APPROVED')
      return
    }
    setLoading(true)
    try {
      const { data } = await axios.post(`${API}/jd/iterate`, {
        role_request: role,
        requirements: requirements || undefined,
        jd_draft: jd,
        feedback: feedback || undefined,
        action
      }, { headers: { Authorization: `Bearer ${token}` } })
      setJd(data.jd_draft)
      setStatus(data.status)
    } finally { setLoading(false) }
  }

  return (
    <section className="card p-6">
      <div className="mb-4 text-lg font-semibold">Step 1 · Create and iterate JD</div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Role (e.g., Backend Engineer, 0–2 years)" value={role} onChange={e=>setRole(e.target.value)} />
        <input className="input" placeholder="(Optional) Requirements" value={requirements} onChange={e=>setRequirements(e.target.value)} />
      </div>
      <div className="mt-3 flex gap-3">
        <button disabled={loading || !role} onClick={draft} className="btn-primary">Generate JD</button>
      </div>
      {jd && (
        <div className="mt-6 grid gap-3">
          <div className="text-sm text-slate-400">Draft</div>
          <article className="prose prose-invert max-w-none">
            <pre className="whitespace-pre-wrap text-slate-200">{jd}</pre>
          </article>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="input" placeholder="Feedback for regeneration/edit" value={feedback} onChange={e=>setFeedback(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-3">
            <button disabled={loading} onClick={()=>iterate('regenerate')} className="btn-primary">Regenerate</button>
            <button disabled={loading} onClick={()=>iterate('edit')} className="btn-primary">Edit with feedback</button>
            <button disabled={loading} onClick={()=>iterate('approve')} className="btn-primary">Approve</button>
          </div>
          <div className="text-xs text-slate-400">Status: {status}</div>
        </div>
      )}
    </section>
  )
}


