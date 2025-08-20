import { useState } from 'react'

export default function Founders() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function startCheckout() {
    setLoading(true); setError(null)
    try {
      const r = await fetch('/api/checkout', { method: 'POST' })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error || 'Checkout failed')
      window.location.href = data.url
    } catch (e) {
      setError(e.message || 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="card">
        <div className="badge">Early Access</div>
        <div className="h1">FitSnap Founders Pass — $9/mo</div>
        <div className="sub">
          Support the build, get early features, and help steer the roadmap. Limited early seats. Cancel anytime.
        </div>
        <ul className="list">
          <li>Unlimited scans & history (as features roll out)</li>
          <li>Bulk rewrites (resume bullets, cover letters, recruiter DMs)</li>
          <li>Outcome tracking to see what predicts callbacks</li>
          <li>Priority feedback channel & founder badge</li>
        </ul>
        <div style={{marginTop:16, display:'flex', gap:12}}>
          <button onClick={startCheckout} disabled={loading}>
            {loading ? 'Redirecting…' : 'Become a Founder ($9/mo)'}
          </button>
          <a className="badge" href="/">Back to app</a>
        </div>
        {error && <div className="sub" style={{color:'#fecaca', marginTop:12}}>{error}</div>}
      </div>
    </div>
  )
}
