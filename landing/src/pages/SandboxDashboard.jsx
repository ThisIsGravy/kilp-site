import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiUrl, SALES_EMAIL } from '../lib/api'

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

// Grade comes from the gateway's own "Verification Result:" audit-trace line
// (kilp/endpoints/gateway.py). No such line → no grade is shown.
const GRADES = {
  PASS: {
    color: 'text-accent-emerald',
    subtitle: 'Validated',
    caption: 'The answer was verified against the matched rule on the first pass.',
  },
  CORRECTED: {
    color: 'text-accent-amber',
    subtitle: 'Corrected',
    caption: 'An LLM draft violated a rule; Kilp forced a correction and verified the corrected answer.',
  },
  BLOCKED: {
    color: 'text-accent-rose',
    subtitle: 'Blocked / refused',
    caption: 'Kilp refused the request (fail-closed). No unverified answer was returned.',
  },
}

function gradeFromTrace(trace) {
  const line = (trace || []).find((t) => t.startsWith('Verification Result:')) || ''
  if (/Blocked/i.test(line)) return 'BLOCKED'
  if (/Corrected/i.test(line)) return 'CORRECTED'
  if (/Verified/i.test(line)) return 'PASS'
  return null
}

const ACCESS_MAILTO = `mailto:${SALES_EMAIL}?subject=${encodeURIComponent('Kilp playground access (design partner)')}`

// Honest, actionable message for a failed /api/v1/demo-compare call.
function playgroundError(status, detail) {
  if (status === 401 || status === 403) {
    return {
      message: 'The production gateway only accepts requests authenticated with a registered API key, so this browser playground can’t call it directly. Live playground access is currently limited to design partners.',
      contact: true,
    }
  }
  if (status === 404) {
    return { message: 'The playground endpoint isn’t available on this deployment.', contact: true }
  }
  if (status === 429) return { message: 'Rate limit reached — please wait a minute and try again.', contact: false }
  if (status === 402) return { message: detail || 'Monthly reasoning-cycle quota reached.', contact: false }
  if (status === 413 || status === 422) {
    return { message: 'That prompt couldn’t be processed — try a shorter prompt.', contact: false }
  }
  return { message: `The Kilp gateway returned an error (HTTP ${status}). Please try again shortly.`, contact: false }
}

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
  const [error, setError] = useState(null) // { message, contact }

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
    setError(null)
  }

  const runPrompt = async () => {
    if (!prompt.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)

    const url = apiUrl('/api/v1/demo-compare')
    if (!url) {
      setError({
        message: 'The live playground isn’t connected on this site yet. Playground access is currently limited to design partners.',
        contact: true,
      })
      setLoading(false)
      return
    }

    try {
      let res
      try {
        res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: prompt.trim() }),
        })
      } catch {
        setError({
          message: import.meta.env.DEV
            ? 'Couldn’t reach the Kilp gateway. Is the backend running on port 8000?'
            : 'Couldn’t reach the Kilp gateway. Check your connection and try again.',
          contact: false,
        })
        return
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        setError(playgroundError(res.status, typeof err.detail === 'string' ? err.detail : ''))
        return
      }

      const data = await res.json().catch(() => null)
      if (!data || !data.kilp_response) {
        setError({ message: 'The Kilp gateway returned an unexpected response.', contact: false })
        return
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
        raw: data,
      })
    } finally {
      setLoading(false)
    }
  }

  if (!sandbox) return null

  const cyclePercent = Math.min((sandbox.cyclesUsed / sandbox.cyclesTotal) * 100, 100)
  const trace = result?.kilpResponse?.audit_trace || []
  const grade = gradeFromTrace(trace)
  const gradeMeta = grade ? GRADES[grade] : null
  const sanitizerLines = trace.filter((t) => t.startsWith('Sanitizer:'))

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

            {/* Always-mounted live region so the error is announced when it appears. */}
            <div role="alert">
              {error && (
                <div className="rounded-lg border border-accent-rose/20 bg-accent-rose/5 p-4 space-y-2">
                  <p className="text-accent-rose text-sm">{error.message}</p>
                  {error.contact && (
                    <p className="text-text-secondary text-sm">
                      <a href={ACCESS_MAILTO} className="font-medium text-text-primary underline underline-offset-2">
                        Email {SALES_EMAIL}
                      </a>{' '}
                      to request design-partner access.
                    </p>
                  )}
                </div>
              )}
            </div>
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
                {(gradeMeta || result.divergence) && (
                  <div className="rounded-2xl border border-border bg-surface-overlay p-6 space-y-3">
                    {gradeMeta && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono text-text-muted uppercase tracking-[0.2em]">Compliance Grade</span>
                          <span className={`text-2xl font-display font-black ${gradeMeta.color}`}>{grade}</span>
                        </div>
                        <p className="text-text-muted text-xs">{gradeMeta.caption}</p>
                      </>
                    )}
                    {result.divergence && (
                      <p className="text-accent-amber text-xs font-mono">
                        Divergence detected — raw LLM answer differs from Kilp's response.
                      </p>
                    )}
                  </div>
                )}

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
                  {sanitizerLines.length > 0 && (
                    <PipelineStage
                      num="02"
                      title="PII Scrubber"
                      subtitle="Sanitization"
                      accent="text-accent-amber"
                    >
                      <div className="font-mono text-xs text-text-muted space-y-1">
                        {sanitizerLines.map((t, i) => <p key={i}>{t}</p>)}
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
                    title="Kilp Response"
                    subtitle={gradeMeta ? gradeMeta.subtitle : 'Gateway output'}
                    accent={gradeMeta ? gradeMeta.color : 'text-text-muted'}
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
                    subtitle="Decision trace"
                    accent="text-deep-light"
                  >
                    {trace.length > 0 ? (
                      <div className="font-mono text-xs text-text-muted space-y-1 max-h-48 overflow-y-auto">
                        {trace.map((t, i) => (
                          <p key={i} className="border-l-2 border-border pl-3 py-0.5">{t}</p>
                        ))}
                      </div>
                    ) : (
                      <p className="font-mono text-xs text-text-muted">No decision trace was returned.</p>
                    )}
                    <p className="mt-3 text-xs text-text-muted">
                      This is the trace returned with the response. Kilp also writes it to a hash-chained audit
                      log; reading stored log entries requires an ADMIN or AUDITOR key, so they aren’t shown here.
                    </p>
                  </PipelineStage>

                  {/* Full JSON */}
                  <details className="rounded-xl border border-border bg-surface-overlay">
                    <summary className="px-5 py-3 cursor-pointer text-xs font-mono text-text-muted uppercase tracking-[0.15em] hover:text-text-secondary transition-colors">
                      Raw JSON Response
                    </summary>
                    <pre className="px-5 pb-4 font-mono text-xs text-text-muted overflow-x-auto whitespace-pre-wrap">
                      {JSON.stringify(result.raw, null, 2)}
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
