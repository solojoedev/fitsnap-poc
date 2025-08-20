import Head from 'next/head'
import { useState } from 'react'


export default function Home() {
  const [resume, setResume] = useState('')
  const [jd, setJd] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  async function handleScore(e) {
    e.preventDefault()
    setLoading(true); setError(null)
    try {
      const res = await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume, jd })
      })
      if (!res.ok) throw new Error('Request failed')
      const data = await res.json()
      setResult(data)
    } catch (err) {
      setError('Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  async function copyBullet() {
    if (!result?.bullet_suggestion) return
    try {
      await navigator.clipboard.writeText(result.bullet_suggestion)
      setCopied(true); setTimeout(()=>setCopied(false), 1200)
    } catch {}
  }

  return (
    <div className="container">
<Head><title>FitSnap — Paste & Score</title><meta name="description" content="Paste-only Windows/Endpoint job fit checker" /></Head>
<div className="container">
      <div className="card">
        <div className="h1">FitSnap — Paste & Score (POC)</div>
        <div className="sub">Paste your resume and a JD. Nothing is stored. Scores are heuristic: Must-Haves(50) • Core(30) • Nice(10) • Seniority/Outcomes(10).</div>
        <form onSubmit={handleScore} className="grid grid-2">
          <div>
            <div className="badge">Resume</div>
            <textarea value={resume} onChange={e=>setResume(e.target.value)} placeholder="Paste resume text…" />
          </div>
          <div>
            <div className="badge">Job Description</div>
            <textarea value={jd} onChange={e=>setJd(e.target.value)} placeholder="Paste job description…" />
          </div>
          <div><button disabled={loading || !resume || !jd}>{loading ? 'Scoring…' : 'Get Fit Score'}</button></div>
        </form>
      </div>

      {error && <div className="card" style={{borderColor:'#7f1d1d', marginTop:16}}>{error}</div>}

      {result && (
        <div className="grid" style={{marginTop:16}}>
          <div className="card">
            <div className="badge">Overall</div>
            <div className="gauge">{result.overall}%</div>
            <div className="sub">Must-Haves {result.must_haves}% • Core {result.core}% • Nice {result.nice}% • Seniority/Outcomes {result.seniority_outcomes}%</div>
          </div>
          <div className="card">
            <div className="badge">Top Matches</div>
            <ul className="list">
              {result.strong_matches?.map((m,i)=>(<li key={i}><span className="mono">[{m.skill}]</span> {m.note}</li>))}
            </ul>
          </div>
          <div className="card">
            <div className="badge">Top Gaps</div>
            <ul className="list">
              {result.gaps?.map((g,i)=>(<li key={i}><span className="mono">[{g.skill}]</span> {g.why_it_matters} {g.add_to_resume ? <em> — Add: {g.add_to_resume}</em> : null}</li>))}
            </ul>
          </div>
          <div className="card">
            <div className="badge">Suggested Bullet</div>
            <div className="mono" style={{display:'flex',alignItems:'center',gap:12}}>
              <span>{result.bullet_suggestion || '—'}</span>
              <button onClick={copyBullet} disabled={!result?.bullet_suggestion} title="Copy to clipboard">{copied?'Copied!':'Copy'}</button>
            </div>
          </div>
          <div className="card">
            <div className="badge">Mini Project</div>
            <div><strong>{result.mini_project?.title}</strong></div>
            <div className="sub">{result.mini_project?.brief}</div>
            <div className="mono">Time: {result.mini_project?.time} • Evidence: {result.mini_project?.evidence}</div>
          </div>
        </div>
      )}

      <div className="footer">
        <div>Privacy: POC processes in-memory and does not persist text. © {new Date().getFullYear()} FitSnap</div>
        <div><a href="/privacy">Privacy</a> • <a href="/terms">Terms</a> • <a href="/founders">Founders</a></div>
      </div>
      </div>
    </div>
  )
}
