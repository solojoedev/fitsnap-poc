import Stripe from 'stripe'

export async function getServerSideProps({ query }) {
  const session_id = query.session_id || null
  let email = null
  try {
    if (session_id && process.env.STRIPE_SECRET_KEY) {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
      const session = await stripe.checkout.sessions.retrieve(session_id)
      email = session?.customer_details?.email || null
    }
  } catch {}
  return { props: { email, sessionId: session_id } }
}

export default function Success({ email, sessionId }) {
  return (
    <div className="container">
      <div className="card">
        <div className="badge">Success</div>
        <div className="h1">You’re in — thanks for supporting FitSnap!</div>
        <div className="sub">
          {email ? <>We’ve recorded <strong>{email}</strong> from your Stripe checkout.</> : 'We could not read your email from Stripe in this demo.'}
          {' '}Keep your Stripe receipt for reference.
        </div>
        <ul className="list">
          <li>Founders get early features as we release them.</li>
          <li>No account needed in this POC. We’ll announce upgrades on the site.</li>
        </ul>
        <div style={{marginTop:16}}><a className="badge" href="/">Back to app</a></div>
      </div>
    </div>
  )
}
