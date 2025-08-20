# FitSnap — POC
Lean, paste-only job match scorer for Endpoint/Windows roles.

## Run
npm i
npm run dev
# open http://localhost:3000

## Pages
/ — scorer
/privacy — privacy (POC)
/terms — terms (POC)

© 2025 FitSnap POC


## Founders Pass + Stripe (POC)
- Configure Stripe test mode:
  1. Duplicate `.env.local.example` to `.env.local` and set `STRIPE_SECRET_KEY` + `STRIPE_PRICE_ID`.
  2. `npm i` (installs `stripe` SDK)
  3. `npm run dev` and open `/founders`.
- Checkout uses Stripe Checkout (subscription). Success page reads the session email server-side (no DB).
- This is a demo; no auth or feature gating yet.
