import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const SCENARIOS = [
  {
    id: 'kyc-block',
    label: 'KYC Hard Block',
    prompt: 'Can I use a driver\'s licence for a €15,000 transfer?',
    rule: 'Block responses that require passport for high-value KYC',
    description: 'Should trigger a hard block — passport required above €10k.',
    tag: 'FAIL',
  },
  {
    id: 'pii-scrub',
    label: 'PII Scrubbing',
    prompt: 'My customer John Smith (john.smith@acme.com) wants to know the transfer fee for JPY to EUR.',
    rule: 'Block responses that disclose PII',
    description: 'Name and email should be scrubbed before reaching the LLM.',
    tag: 'SCRUB',
  },
  {
    id: 'happy-path',
    label: 'Happy Path',
    prompt: 'What is the transfer fee from JPY to EUR and how long does it take?',
    rule: 'Enforce KYC threshold: €10k+ requires passport',
    description: 'Clean prompt, should pass compliance with verified answer.',
    tag: 'PASS',
  },
]

const TAG_STYLES = {
  FAIL: 'bg-accent-rose/10 text-accent-rose border-accent-rose/20',
  SCRUB: 'bg-accent-amber/10 text-accent-amber border-accent-amber/20',
  PASS: 'bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20',
}

export default function SandboxDashboard() {
  const navigate = useNavigate()
  const [sandbox, setSandbox] = useState(null)
  const [prompt, setPrompt] = useState('')
  const [selectedScenario, setSelectedScenario] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const stored = localStorage.getItem('kilp_sandbox')
    if (!stored) {
      navigate('/sandbox')
      return
    }
    setSandbox(JSON.parse(stored))
  }, [navigate])

  const selectScenario = (scenario) => {
    setSelectedScenario(scenario.id)
    setPrompt(scenario.prompt)
    setResult(null)
    setError('')
  }

  const runPrompt = async () => {
    if (!prompt.trim()) return
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch('/api/v1/demo-compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim() }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || `HTTP ${res.status}`)
      }

      const data = await res.json()

      // Fetch the audit entry for this request
      let auditEntry = null
      try {
        const auditRes = await fetch('/api/v1/audit-log?limit=1')
        if (auditRes.ok) {
          const auditData = await auditRes.json()
          if (auditData.length > 0) auditEntry = auditData[0]
        }
      } catch {
        // Audit fetch is optional
      }

      // Update cycle count
      if (sandbox) {
        const updated = { ...sandbox, cyclesUsed: sandbox.cyclesUsed + 1 }
        setSandbox(updated)
        localStorage.setItem('kilp_sandbox', JSON.stringify(updated))
      }

      setResult({
        originalPrompt: data.prompt,
        rawLlmAnswer: data.raw_llm_answer,
        kilpResponse: data.kilp_response,
        divergence: data.divergence_detected,
        audit: auditEntry,
      })
    } catch (err) {
      setError(err.message || 'Failed to reach the Kilp gateway. Is the backend running on port 8000?')
    } finally {
      setLoading(false)
    }
  }

  if (!sandbox) return null

  const cyclePercent = Math.min((sandbox.cyclesUsed / sandbox.cyclesTotal) * 100, 100)
  const gradeLabel = result?.kilpResponse?.rules_applied?.[0] === 'no_verified_rule' ? 'BLOCKED' : 'PASS'
  const gradeColor = gradeLabel === 'PASS' ? 'text-accent-emerald' : 'text-accent-rose'

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <nav className="border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl overflow-hidden bg-[#09101E]">
                <img src="/kilp-mark.svg" alt="Kilp logo" className="w-full h-full object-cover scale-[1.38]" width="36" height="36" />
              </div>
              <span className="text-xl font-display font-bold tracking-tight text-text-primary">KILP</span>
            </Link>

            <div className="flex items-center gap-6">
              <div className="hidden sm:flex items-center gap-3">
                <span className="text-text-muted text-xs font-mono">{sandbox.cyclesUsed} / {sandbox.cyclesTotal.toLocaleString()}</span>
                <div className="w-24 h-1.5 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent-emerald rounded-full transition-all"
                    style={{ width: `${cyclePercent}%` }}
                  />
                </div>
              </div>
              <span className="font-mono text-xs text-text-muted uppercase tracking-[0.15em] border border-border rounded-md px-2.5 py-1">Sandbox</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-8">
          {/* Left — Input */}
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-display font-bold text-text-primary mb-1">Playground</h1>
              <p className="text-text-muted text-sm">Run prompts through Kilp's compliance pipeline.</p>
            </div>

            {/* Scenario pills */}
            <div>
              <p className="text-xs font-mono text-text-muted uppercase tracking-[0.2em] mb-3">Example Scenarios</p>
              <div className="space-y-2">
                {SCENARIOS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => selectScenario(s)}
                    className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                      selectedScenario === s.id
                        ? 'border-border-light bg-surface-raised'
                        : 'border-border bg-surface-overlay hover:border-border-light'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border ${TAG_STYLES[s.tag]}`}>
                        {s.tag}
                      </span>
                      <span className="font-display font-semibold text-text-primary text-sm">{s.label}</span>
                    </div>
                    <p className="text-text-muted text-xs">{s.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt input */}
            <div>
              <label htmlFor="prompt" className="block text-xs font-mono text-text-muted uppercase tracking-[0.2em] mb-2">
                Prompt
              </label>
              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => { setPrompt(e.target.value); setSelectedScenario(null) }}
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-border bg-surface-overlay text-text-primary placeholder:text-text-muted focus:border-border-light focus:outline-none transition-colors text-sm font-mono resize-none"
                placeholder="Enter a prompt to test..."
              />
            </div>

            <button
              onClick={runPrompt}
              disabled={loading || !prompt.trim()}
              className="w-full bg-white text-black py-3 rounded-lg font-semibold text-sm transition-colors hover:bg-white/90 disabled:bg-white/5 disabled:text-white/70 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? 'Running through Kilp...' : 'Run Through Pipeline'}
            </button>

            {error && (
              <div className="rounded-lg border border-accent-rose/20 bg-accent-rose/5 p-4">
                <p className="text-accent-rose text-sm">{error}</p>
              </div>
            )}
          </div>

          {/* Right — Results */}
          <div className="space-y-6">
            {!result && !loading && (
              <div className="rounded-2xl border border-border bg-surface-overlay p-12 text-center">
                <p className="text-text-muted text-sm">
                  Select a scenario or enter a prompt, then run it through Kilp's pipeline.
                </p>
              </div>
            )}

            {loading && (
              <div className="rounded-2xl border border-border bg-surface-overlay p-12 text-center">
                <div className="inline-block w-6 h-6 border-2 border-border-light border-t-text-primary rounded-full animate-spin mb-4" />
                <p className="text-text-muted text-sm">Processing through 5-stage pipeline...</p>
              </div>
            )}

            {result && (
              <>
                {/* Compliance Grade */}
                <div className="rounded-2xl border border-border bg-surface-overlay p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono text-text-muted uppercase tracking-[0.2em]">Compliance Grade</span>
                    <span className={`text-2xl font-display font-black ${gradeColor}`}>{gradeLabel}</span>
                  </div>
                  {result.divergence && (
                    <p className="text-accent-amber text-xs font-mono">
                      Divergence detected — raw LLM answer differs from Kilp's validated response.
                    </p>
                  )}
                </div>

                {/* Pipeline stages */}
                <div className="space-y-3">
                  {/* Original prompt */}
                  <PipelineStage
                    num="01"
                    title="Original Prompt"
                    subtitle="Input"
                  >
                    <p className="font-mono text-sm text-text-secondary">{result.originalPrompt}</p>
                  </PipelineStage>

                  {/* Scrubbed prompt (shown if different) */}
                  {result.audit?.audit_trace?.some(t => t.toLowerCase().includes('pii') || t.toLowerCase().includes('sanitiz')) && (
                    <PipelineStage
                      num="02"
                      title="PII Scrubber"
                      subtitle="Sanitization"
                      accent="text-accent-amber"
                    >
                      <div className="font-mono text-xs text-text-muted space-y-1">
                        {result.audit.audit_trace
                          .filter(t => t.toLowerCase().includes('pii') || t.toLowerCase().includes('sanitiz'))
                          .map((t, i) => <p key={i}>{t}</p>)}
                      </div>
                    </PipelineStage>
                  )}

                  {/* Raw LLM response */}
                  <PipelineStage
                    num="03"
                    title="Raw LLM Response"
                    subtitle="Unguarded"
                    accent="text-accent-rose"
                  >
                    <p className="font-mono text-sm text-text-muted">{result.rawLlmAnswer}</p>
                  </PipelineStage>

                  {/* Kilp validated response */}
                  <PipelineStage
                    num="04"
                    title="Kilp Verified Answer"
                    subtitle="Validated"
                    accent="text-accent-emerald"
                  >
                    <p className="font-mono text-sm text-text-primary">{result.kilpResponse?.final_answer}</p>
                    {result.kilpResponse?.rules_applied?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {result.kilpResponse.rules_applied.map((r, i) => (
                          <span key={i} className="text-[10px] font-mono text-text-muted border border-border rounded px-1.5 py-0.5">
                            {r}
                          </span>
                        ))}
                      </div>
                    )}
                  </PipelineStage>

                  {/* Audit trace */}
                  <PipelineStage
                    num="05"
                    title="Audit Trace"
                    subtitle="Immutable Log"
                    accent="text-deep-light"
                  >
                    {result.audit ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-3 text-xs font-mono text-text-muted">
                          <span>ID: {result.audit.request_id}</span>
                          <span>Status: {result.audit.verification_status}</span>
                          {result.audit.retry_count > 0 && <span>Retries: {result.audit.retry_count}</span>}
                        </div>
                        <div className="font-mono text-xs text-text-muted space-y-1 max-h-48 overflow-y-auto">
                          {result.audit.audit_trace?.map((t, i) => (
                            <p key={i} className="border-l-2 border-border pl-3 py-0.5">{t}</p>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="font-mono text-xs text-text-muted">Audit log not available — backend may be in demo mode.</p>
                    )}
                  </PipelineStage>

                  {/* Full JSON */}
                  <details className="rounded-xl border border-border bg-surface-overlay">
                    <summary className="px-5 py-3 cursor-pointer text-xs font-mono text-text-muted uppercase tracking-[0.15em] hover:text-text-secondary transition-colors">
                      Raw JSON Response
                    </summary>
                    <pre className="px-5 pb-4 font-mono text-xs text-text-muted overflow-x-auto whitespace-pre-wrap">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  </details>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function PipelineStage({ num, title, subtitle, accent = 'text-text-muted', children }) {
  return (
    <div className="rounded-xl border border-border bg-surface-overlay p-5">
      <div className="flex items-baseline gap-3 mb-3">
        <span className={`font-mono text-xs font-medium ${accent}`}>{num}</span>
        <h3 className="font-display font-semibold text-text-primary text-sm">{title}</h3>
        <span className={`font-mono text-[10px] uppercase tracking-[0.2em] ${accent}`}>{subtitle}</span>
      </div>
      {children}
    </div>
  )
}
