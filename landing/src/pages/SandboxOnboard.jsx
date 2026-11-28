import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiUrl, SUPPORT_EMAIL } from '../lib/api'

const REVEAL_MAX_ATTEMPTS = 7 // ~12s of polling while the Stripe webhook provisions the key
const REVEAL_RETRY_MS = 2000
const PAID_MONTHLY_CYCLES = 100000

// After Stripe checkout the success URL is /sandbox?checkout=success&session_id=cs_...
function readCheckoutSessionId() {
  const params = new URLSearchParams(window.location.search)
  if (params.get('checkout') !== 'success') return null
  return params.get('session_id') || null
}

// GET /api/v1/billing/session/{id} errors: 410 already revealed, 400 bad id, 404 unknown session,
// 429 rate limited, 503 billing not configured, 502 Stripe lookup failed.
function revealErrorMessage(status) {
  if (status === 410) {
    return `This key was already shown once and can’t be displayed again. Email ${SUPPORT_EMAIL} to rotate it.`
  }
  if (status === 400 || status === 404) {
    return `This checkout link isn’t valid. If you completed a payment, email ${SUPPORT_EMAIL} with your receipt.`
  }
  if (status === 429) return 'Too many attempts — please wait a minute, then refresh this page.'
  if (status === 503) {
    return `Billing is temporarily unavailable. Your payment is safe — refresh this page later or email ${SUPPORT_EMAIL}.`
  }
  return `We couldn’t retrieve your key right now. Refresh this page in a moment, or email ${SUPPORT_EMAIL}.`
}

export default function SandboxOnboard() {
  const navigate = useNavigate()
  // Derived from the URL on first render so paying customers never see the free-sandbox form flash.
  const [checkoutSessionId] = useState(readCheckoutSessionId)
  const isPaid = Boolean(checkoutSessionId)
  const [form, setForm] = useState({ email: '', company: '' })
  const [step, setStep] = useState(isPaid ? 'generating' : 'form') // form | generating | done | reveal-error
  // Value in the copy box: the live API key (paid) or the local sandbox session id (free).
  const [copyValue, setCopyValue] = useState('')
  const [revealProblem, setRevealProblem] = useState(null) // { title, message }

  // The key reveal is one-time on the server, so it must run exactly once — even under
  // React StrictMode, which mounts → unmounts → remounts effects in development.
  const revealStartedRef = useRef(false)
  const mountedRef = useRef(false)
  const retryTimerRef = useRef(null)

  useEffect(() => {
    mountedRef.current = true
    if (checkoutSessionId && !revealStartedRef.current) {
      revealStartedRef.current = true

      const fail = (title, message) => {
        if (!mountedRef.current) return
        setRevealProblem({ title, message })
        setStep('reveal-error')
      }

      const reveal = async (attempt) => {
        const url = apiUrl(`/api/v1/billing/session/${encodeURIComponent(checkoutSessionId)}`)
        if (!url) {
          fail('We couldn’t retrieve your API key', `The billing service isn’t reachable from this page. Email ${SUPPORT_EMAIL} with your receipt and we’ll send your key.`)
          return
        }
        let res
        let data
        try {
          res = await fetch(url, { cache: 'no-store' })
          data = await res.json().catch(() => ({}))
        } catch {
          fail('We couldn’t retrieve your API key', `We couldn’t reach the billing service. Check your connection and refresh this page, or email ${SUPPORT_EMAIL}.`)
          return
        }
        if (!mountedRef.current) return

        if (res.ok && data.status === 'ok' && typeof data.api_key === 'string' && data.api_key) {
          setCopyValue(data.api_key)
          // Only non-secret plan info is kept for the dashboard — never the live key.
          localStorage.setItem('kilp_sandbox', JSON.stringify({
            tenant: data.tenant_id, cyclesUsed: 0, cyclesTotal: PAID_MONTHLY_CYCLES,
            paid: true, createdAt: new Date().toISOString(),
          }))
          // The key can't be revealed twice, so drop session_id: a refresh must not
          // come back to a "copy this key" screen with nothing to copy.
          window.history.replaceState(window.history.state, '', window.location.pathname)
          setStep('done')
          return
        }
        if (res.ok && data.status === 'pending') {
          if (attempt + 1 < REVEAL_MAX_ATTEMPTS) {
            retryTimerRef.current = setTimeout(() => reveal(attempt + 1), REVEAL_RETRY_MS) // webhook race
          } else {
            fail('Payment received — your key is still provisioning', `This can take a minute. Refresh this page shortly; if your key still doesn’t appear, email ${SUPPORT_EMAIL}.`)
          }
          return
        }
        fail(
          res.status === 410 ? 'This key was already revealed' : 'We couldn’t retrieve your API key',
          revealErrorMessage(res.ok ? 502 : res.status),
        )
      }

      reveal(0)
    }
    return () => {
      mountedRef.current = false
      clearTimeout(retryTimerRef.current)
    }
  }, [checkoutSessionId])

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStep('generating')

    // Local sandbox session id. This is NOT an API key: it is generated in the browser,
    // never registered with the backend, and cannot authenticate gateway requests.
    const sessionId = 'sbx_' + crypto.randomUUID().replace(/-/g, '').slice(0, 24)

    // Store in localStorage for the dashboard
    const sandbox = {
      email: form.email,
      company: form.company,
      sessionId,
      cyclesUsed: 0,
      cyclesTotal: 5000,
      createdAt: new Date().toISOString(),
    }
    localStorage.setItem('kilp_sandbox', JSON.stringify(sandbox))

    setTimeout(() => {
      setCopyValue(sessionId)
      setStep('done')
    }, 1200)
  }

  return (
    <div className="min-h-screen bg-surface">
      <nav className="border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl overflow-hidden bg-[#09101E]">
                <img src="/kilp-mark.svg" alt="Kilp logo" className="w-full h-full object-cover scale-[1.38]" width="36" height="36" />
              </div>
              <span className="text-xl font-display font-bold tracking-tight text-text-primary">KILP</span>
            </Link>
            <span className="font-mono text-xs text-text-muted uppercase tracking-[0.2em]">Developer Sandbox</span>
          </div>
        </div>
      </nav>

      <main className="max-w-md mx-auto px-4 pt-28 pb-28">
        {step === 'form' && (
          <div className="fade-up">
            <p className="text-sm uppercase tracking-[0.3em] text-text-muted font-mono mb-4">Step 1 of 2</p>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-text-primary mb-3">
              Create your sandbox
            </h1>
            <p className="text-text-secondary mb-10">
              5,000 free reasoning cycles. Test Kilp's compliance pipeline against your own prompts.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-text-secondary mb-1.5">Work Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-surface-overlay text-text-primary placeholder:text-text-muted focus:border-border-light focus:outline-none transition-colors text-sm"
                  placeholder="jane@acme.com"
                />
              </div>
              <div>
                <label htmlFor="company" className="block text-sm font-medium text-text-secondary mb-1.5">Company Name</label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  required
                  value={form.company}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-surface-overlay text-text-primary placeholder:text-text-muted focus:border-border-light focus:outline-none transition-colors text-sm"
                  placeholder="Acme FinTech"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-white text-black py-3.5 rounded-lg font-semibold text-sm transition-colors hover:bg-white/90 cursor-pointer mt-2"
              >
                Create Sandbox
              </button>
            </form>
          </div>
        )}

        {step === 'generating' && (
          <div className="text-center pt-16" role="status">
            <div className="inline-block w-8 h-8 border-2 border-border-light border-t-text-primary rounded-full animate-spin mb-6" aria-hidden="true" />
            <p className="text-text-secondary">
              {isPaid ? 'Payment received. Retrieving your API key…' : 'Provisioning your sandbox...'}
            </p>
          </div>
        )}

        {step === 'reveal-error' && revealProblem && (
          <div className="fade-up">
            <p className="text-sm uppercase tracking-[0.3em] text-accent-amber font-mono mb-4">Checkout</p>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-text-primary mb-6">
              {revealProblem.title}
            </h1>
            <p role="alert" className="text-accent-amber text-sm mb-8 rounded-lg border border-accent-amber/30 bg-accent-amber/5 p-4 leading-relaxed">
              {revealProblem.message}
            </p>
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Kilp API key after checkout')}`}
              className="block w-full text-center border border-border-light hover:border-text-muted text-text-primary py-3.5 rounded-lg font-semibold text-sm transition-colors"
            >
              Email {SUPPORT_EMAIL}
            </a>
          </div>
        )}

        {step === 'done' && (
          <div className="fade-up">
            <p className="text-sm uppercase tracking-[0.3em] text-accent-emerald font-mono mb-4">
              {isPaid ? 'Checkout complete' : 'Step 2 of 2'}
            </p>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-text-primary mb-3">
              {isPaid ? 'Your API key' : 'Your sandbox is ready'}
            </h1>
            <p className="text-text-secondary mb-8">
              {isPaid
                ? 'Copy this key now — it is shown only once and can’t be displayed again. Send it in the X-API-Key header to authenticate requests to the Kilp gateway.'
                : 'This sandbox session ID identifies your sandbox in this browser. It is not an API key and can’t authenticate requests to the Kilp gateway — production API keys come with a paid plan.'}
            </p>

            <div className="rounded-xl border border-border bg-surface-overlay p-4 mb-8">
              <p className="text-xs font-mono text-text-muted uppercase tracking-[0.2em] mb-2">
                {isPaid ? 'API key' : 'Sandbox session ID'}
              </p>
              <div className="flex items-center justify-between gap-3">
                <code className="font-mono text-sm text-accent-cyan break-all">{copyValue}</code>
                <button
                  onClick={() => navigator.clipboard.writeText(copyValue)}
                  className="shrink-0 text-text-muted hover:text-text-primary transition-colors cursor-pointer p-1"
                  aria-label={isPaid ? 'Copy API key' : 'Copy sandbox session ID'}
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface-overlay p-5 mb-8">
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-text-secondary text-sm">Reasoning cycles</span>
                <span className="font-mono text-sm text-text-primary">
                  0 / {(isPaid ? PAID_MONTHLY_CYCLES : 5000).toLocaleString()}
                </span>
              </div>
              <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
                <div className="h-full bg-accent-emerald rounded-full" style={{ width: '0%' }} />
              </div>
            </div>

            <button
              onClick={() => navigate('/sandbox/dashboard')}
              className="w-full bg-white text-black py-3.5 rounded-lg font-semibold text-sm transition-colors hover:bg-white/90 cursor-pointer"
            >
              Open Playground
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
