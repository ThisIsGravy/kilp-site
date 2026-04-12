import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function SandboxOnboard() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', company: '' })
  const [step, setStep] = useState('form') // form | generating | done
  const [apiKey, setApiKey] = useState('')

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStep('generating')

    // Generate a sandbox API key (client-side for MVP)
    const key = 'klp_sandbox_' + crypto.randomUUID().replace(/-/g, '').slice(0, 24)

    // Store in localStorage for the dashboard
    const sandbox = {
      email: form.email,
      company: form.company,
      apiKey: key,
      cyclesUsed: 0,
      cyclesTotal: 5000,
      createdAt: new Date().toISOString(),
    }
    localStorage.setItem('kilp_sandbox', JSON.stringify(sandbox))

    setTimeout(() => {
      setApiKey(key)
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
                Generate API Key
              </button>
            </form>
          </div>
        )}

        {step === 'generating' && (
          <div className="text-center pt-16">
            <div className="inline-block w-8 h-8 border-2 border-border-light border-t-text-primary rounded-full animate-spin mb-6" />
            <p className="text-text-secondary">Provisioning your sandbox...</p>
          </div>
        )}

        {step === 'done' && (
          <div className="fade-up">
            <p className="text-sm uppercase tracking-[0.3em] text-accent-emerald font-mono mb-4">Step 2 of 2</p>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-text-primary mb-3">
              Your API key
            </h1>
            <p className="text-text-secondary mb-8">
              Copy this key — you won't see it again. Use it to authenticate requests to the Kilp gateway.
            </p>

            <div className="rounded-xl border border-border bg-surface-overlay p-4 mb-8">
              <div className="flex items-center justify-between gap-3">
                <code className="font-mono text-sm text-accent-cyan break-all">{apiKey}</code>
                <button
                  onClick={() => navigator.clipboard.writeText(apiKey)}
                  className="shrink-0 text-text-muted hover:text-text-primary transition-colors cursor-pointer p-1"
                  aria-label="Copy API key"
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
                <span className="font-mono text-sm text-text-primary">0 / 5,000</span>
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
