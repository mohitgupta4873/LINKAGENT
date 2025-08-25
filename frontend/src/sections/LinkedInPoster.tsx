import { useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

type Props = { token: string }

export function LinkedInPoster({ token }: Props) {
  const [role, setRole] = useState('')
  const [jd, setJd] = useState('')
  const [formLink, setFormLink] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [authorUrn, setAuthorUrn] = useState('')
  const [postedUrl, setPostedUrl] = useState<string|null>(null)
  const [loading, setLoading] = useState(false)

  async function post() {
    setLoading(true)
    try {
      const { data } = await axios.post(`${API}/linkedin/post`, {
        role_request: role,
        jd_draft: jd,
        google_form_link: formLink,
        linkedin_access_token: accessToken,
        linkedin_author_urn: authorUrn
      }, { headers: { Authorization: `Bearer ${token}` } })
      setPostedUrl(data.linkedin_post_url || null)
    } finally { setLoading(false) }
  }

  return (
    <section className="card p-6">
      <div className="mb-4 text-lg font-semibold">Step 2 · Google Form + LinkedIn Post</div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Google Form link" value={formLink} onChange={e=>setFormLink(e.target.value)} />
        <input className="input" placeholder="Role (must match approved JD)" value={role} onChange={e=>setRole(e.target.value)} />
        <textarea className="input h-40" placeholder="Paste Approved JD (Markdown)" value={jd} onChange={e=>setJd(e.target.value)} />
        <input className="input" placeholder="LinkedIn Access Token" value={accessToken} onChange={e=>setAccessToken(e.target.value)} />
        <input className="input" placeholder="LinkedIn Author URN (urn:li:person:xxxx)" value={authorUrn} onChange={e=>setAuthorUrn(e.target.value)} />
      </div>
      <div className="mt-3 flex gap-3">
        <button disabled={loading || !formLink || !accessToken || !authorUrn || !role || !jd} onClick={post} className="btn-primary">Post to LinkedIn</button>
        {postedUrl && <a className="btn-primary" href={postedUrl} target="_blank" rel="noreferrer">View Post</a>}
      </div>
    </section>
  )
}


