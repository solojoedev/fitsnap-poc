
export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { resume = '', jd = '' } = req.body || {}
  const resumeText = (resume || '').toLowerCase()
  const jdText = (jd || '').toLowerCase()

  const ALIASES = {
    intune: ['intune','microsoft endpoint manager','mem','mdm','mam'],
    entra: ['entra id','azure ad','aad','azure active directory'],
    ad: ['active directory','group policy','gpo'],
    powershell: ['powershell',' pwsh',' ps '],
    packaging: ['win32','msi','intunewin','application packaging','app packaging','app deployment'],
    bitlocker: ['bitlocker','device encryption','mbam'],
    compliance: ['cis','nist','compliance','hardening','patch','vulnerability'],
    sccm: ['sccm','mecm','configmgr'],
    zscaler: ['zscaler','zia','zpa','zdx'],
    defender: ['defender for endpoint','mde','microsoft defender'],
    autopilot: ['autopilot',' esp '],
    ca: ['conditional access'],
    horizon: ['vmware horizon','fslogix','windows 365','cloud pc'],
    cyberark: ['cyberark',' epm','privileged access','least privilege'],
    python: ['python '],
    terraform: ['terraform'],
    jamf: ['jamf'],
    documentation: ['documentation','runbook','kb','knowledge base'],
    incident: ['incident','postmortem','on-call','on call','mttr'],
    ci_cd: ['ci/cd','cicd','pipeline']
  }

  const A_TOTAL = ['intune','powershell','entra','ad','packaging','bitlocker','compliance']
  const B_TOTAL = ['sccm','zscaler','defender','autopilot','ca','horizon','cyberark']
  const C_TOTAL = ['python','terraform','jamf','documentation','incident','ci_cd']

  const includesAny = (text, terms) => terms.some(t => text.includes(t))
  const bothPresent = (key) => includesAny(resumeText, ALIASES[key]||[key]) && includesAny(jdText, ALIASES[key]||[key])
  const presentOnlyInJD = (key) => !includesAny(resumeText, ALIASES[key]||[key]) && includesAny(jdText, ALIASES[key]||[key])

  const A_hits = A_TOTAL.filter(bothPresent).length
  const B_hits = B_TOTAL.filter(bothPresent).length
  const C_hits = C_TOTAL.filter(bothPresent).length

  const A = Math.round(100 * A_hits / A_TOTAL.length)
  const B = Math.round(100 * B_hits / B_TOTAL.length)
  const C = Math.round(100 * C_hits / C_TOTAL.length)

  const yearsReqMatches = jdText.match(/(\d+)\+?\s*years?/g) || []
  const yearsReq = Math.max(...yearsReqMatches.map(s=>parseInt(s,10)).filter(n=>!isNaN(n)), 0)
  const yearsHaveMatch = resumeText.match(/(\d+)\+?\s*years?/)
  const yearsHave = yearsHaveMatch ? parseInt(yearsHaveMatch[1], 10) : 0
  const yearRatio = Math.min(1, (yearsHave || 0) / Math.max(1, yearsReq || 1))

  const evidencePoints = (() => {
    let pts = 0
    const numbers = resumeText.match(/\b(\d+%|\d+\+?\s?(devices|endpoints|users|minutes|hours|secs?|weeks|months|years?)|\d{3,})\b/g)
    if (numbers) pts += Math.min(6, numbers.length)
    if (resumeText.includes('mttr')) pts += 2
    if ((resumeText.match(/reduc|improv|cut|fewer|faster/g) || []).length) pts += 1
    return Math.min(30, pts * 5)
  })()
  const seniority = Math.round(yearRatio * 70 + evidencePoints)

  const overall = Math.round(0.5*A + 0.3*B + 0.1*C + 0.1*seniority)

  const strong_matches = [...A_TOTAL, ...B_TOTAL, ...C_TOTAL]
    .filter(k => bothPresent(k))
    .slice(0, 8)
    .map(k => ({ skill: k, note: 'Present in JD and resume' }))

  const gaps = [...A_TOTAL, ...B_TOTAL, ...C_TOTAL]
    .filter(k => presentOnlyInJD(k))
    .slice(0, 8)
    .map(k => ({ skill: k, why_it_matters: whyMatters(k), add_to_resume: suggestionFor(k) }))

  const bullet_suggestion = buildBullet((gaps[0] && gaps[0].skill) || (strong_matches[0] && strong_matches[0].skill) || 'impact')
  const mini_project = miniProjectFor(gaps.map(g=>g.skill))

  return res.status(200).json({ overall, must_haves: A, core: B, nice: C, seniority_outcomes: seniority, strong_matches, gaps, bullet_suggestion, mini_project })

  function whyMatters(skill) {
    const map = {
      intune:'Core MDM for Windows at scale; governs policy, compliance, and apps.',
      powershell:'Automation lever to scale fixes and packaging.',
      entra:'Identity backbone for device-based Conditional Access.',
      ad:'Coexistence/migration with MDM matters.',
      packaging:'Ship updates reliably with detection/rollback.',
      bitlocker:'Baseline security and key escrow; common audit item.',
      compliance:'CIS/NIST posture, patch cadence, vuln SLAs.',
      sccm:'Still common; co-management stories resonate.',
      zscaler:'Zero-trust access; high-impact troubleshooting area.',
      defender:'Exposure/risk feeds remediation.',
      autopilot:'Zero-touch provisioning; ESP hygiene.',
      ca:'Device trust gating to sensitive apps.',
      horizon:'VDI/Cloud PC performance and profile tuning.',
      cyberark:'Least privilege without breaking workflows.',
      python:'Breadth beyond PS; data/ops scripts.',
      terraform:'IaC signal; modern ops.',
      jamf:'Cross-platform breadth.',
      documentation:'Deflects tickets; spreads knowledge.',
      incident:'You handle P1s; reduce MTTR.',
      ci_cd:'Ship reliable automations/configs.'
    }
    return map[skill] || 'Relevant capability for this role.'
  }
  function suggestionFor(skill) {
    const map = {
      zscaler:'Built a PS log collector (PAC/DNS/TLS/MTU + ZSATray); cut MTTR 55% across 3k devices.',
      sccm:'Packaged Win32 apps with detection/rollback; failures -42% across 5 rings.',
      cyberark:'Rolled EPM elevation workflows; local admin footprint -70%.',
      horizon:'Tuned FSLogix includes/excludes; Cloud PC logon 90s→35s.',
      autopilot:'Standardized ESP + driver cadence; RMA cycle time -30%.',
      defender:'Wired MDE exposure→Intune remediations; crit CVEs -50% in 45 days.'
    }
    return map[skill] || ''
  }
  function buildBullet(skill){ return `Delivered ${skill.toUpperCase()} improvements using ringed rollout + automation; cut failures and MTTR while raising compliance.` }
  function miniProjectFor(gapSkills){
    const s = new Set(gapSkills)
    if (s.has('zscaler')) return { title:'Zscaler Log Collector (PowerShell)', brief:'Collect ZSATray logs, DNS, PAC, TLS, MTU checks; ZIP + HTML report.', time:'2–4 hrs', evidence:'Repo + before/after MTTR' }
    if (s.has('sccm')) return { title:'Win32 Packaging Wrapper', brief:'Standard log/exit codes + detection JSON; sample MSI + rollback path.', time:'2–3 hrs', evidence:'Demo package + logs' }
    if (s.has('cyberark')) return { title:'EPM Policy Blueprint', brief:'Elevation workflow tiers; dev-tool carve-outs.', time:'2–3 hrs', evidence:'Policy doc + demo' }
    if (s.has('horizon')) return { title:'FSLogix Tuning Guide', brief:'Measure login times, apply includes/excludes, show deltas.', time:'2–3 hrs', evidence:'Before/after chart' }
    return { title:'Compliance Dashboard (MDE + Intune)', brief:'Pull exposure/compliance, render simple HTML report.', time:'2–3 hrs', evidence:'CSV + screenshot' }
  }
}
