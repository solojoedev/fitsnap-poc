export default function Cancel() {
  return (
    <div className="container">
      <div className="card">
        <div className="badge">Checkout canceled</div>
        <div className="h1">No charge made.</div>
        <div className="sub">You can try again anytime.</div>
        <div style={{marginTop:16}}><a className="badge" href="/founders">Back to Founders</a></div>
      </div>
    </div>
  )
}
