import { useState, useEffect } from 'react'

const EU_AI_ACT_DEADLINE = new Date('2027-12-02T00:00:00Z')

function useCountdown() {
  const [days, setDays] = useState(null)

  useEffect(() => {
    function calc() {
      const diff = EU_AI_ACT_DEADLINE - Date.now()
      setDays(diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0)
    }
    calc()
    const id = setInterval(calc, 60_000)
    return () => clearInterval(id)
  }, [])

  return days
}

const codeLines = [
  { delay: '0.3s', prefix: '>', text: ' "Can I use a driver\'s licence for a €15,000 transfer?"', color: 'text-text-secondary' },
  { delay: '0.9s', prefix: '  PII_SCAN', text: '  Detected: full_name, email → SCRUBBED', color: 'text-accent-amber' },
  { delay: '1.5s', prefix: '  RULE_HIT', text: '  kyc_verification — threshold: €10,000', color: 'text-accent-cyan' },
  { delay: '2.1s', prefix: '  LLM_CALL', text: '  Constrained prompt sent to model...', color: 'text-text-muted' },
  { delay: '2.7s', prefix: '  VALIDATE', text: '  Logic grade: PASS — deterministic match', color: 'text-accent-emerald' },
  { delay: '3.3s', prefix: '  AUDIT', text: '    Immutable trace → 7f3a...c91d', color: 'text-deep-light' },
  { delay: '3.9s', prefix: '  OUTPUT', text: '   "A driver\'s licence is not accepted for transfers above €10,000..."', color: 'text-text-primary' },
]

export default function Hero() {
  const days = useCountdown()

  return (
    <section className="pt-28 pb-28 sm:pt-40 sm:pb-36 overflow-hidden" style={{ scrollMarginTop: '5rem' }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="fade-up fade-up-d1 text-xs uppercase tracking-[0.25em] text-text-muted/50 mb-3 font-medium font-mono">
          Compliance Decision Automation
        </p>
        <p className="fade-up fade-up-d1 text-sm uppercase tracking-[0.3em] text-text-muted mb-6 font-medium font-mono">
          EU AI Act · GDPR Article 22 · DORA · Estonia-Incorporated
        </p>

        <h1 className="fade-up fade-up-d2 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-black tracking-[-0.035em] mb-8 leading-[0.95] text-text-primary" style={{ textWrap: 'balance' }}>
          Decisions You Can <span className="text-accent-emerald">Defend</span>
        </h1>

        {days !== null && (
          <div className="fade-up fade-up-d3 inline-flex items-center gap-3 mb-8 px-4 py-2.5 rounded-lg border border-accent-rose/30 bg-accent-rose/5">
            <span className="font-mono text-2xl font-bold text-accent-rose">{days}</span>
            <span className="text-sm text-text-secondary">days until EU AI Act high-risk enforcement — <span className="text-text-primary font-medium">2 Dec 2027</span></span>
          </div>
        )}

        <p className="fade-up fade-up-d3 text-lg md:text-xl text-text-secondary max-w-2xl mb-12 leading-relaxed">
          If your team uses AI to inform decisions about people, processes, or money, you need documented compliance — not disclaimers. Kilp enforces EU AI Act, GDPR Article 22, and DORA on every AI-assisted decision. Fail-closed by design: when uncertain, it blocks. No professional services required. Live in your systems within a day.
        </p>

        <div className="fade-up fade-up-d4 flex flex-col sm:flex-row gap-4">
          <a
            href="/sandbox"
            className="bg-white text-black px-8 py-3.5 rounded-lg font-semibold transition-colors hover:bg-white/90 text-base cursor-pointer"
          >
            Get Early Access
          </a>
          <a
            href="#how-it-works"
            className="border border-border-light hover:border-text-muted text-text-primary px-8 py-3.5 rounded-lg font-semibold transition-colors text-base cursor-pointer"
          >
            See It in 5 Minutes
          </a>
        </div>

        {/* Code block — the hero's focal point */}
        <div className="fade-up fade-up-d5 mt-20 max-w-3xl">
          <div className="rounded-2xl border border-border bg-surface-overlay overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-surface-raised/50">
              <div className="w-2.5 h-2.5 rounded-full bg-text-muted/30" />
              <div className="w-2.5 h-2.5 rounded-full bg-text-muted/30" />
              <div className="w-2.5 h-2.5 rounded-full bg-text-muted/30" />
              <span className="ml-3 text-xs font-mono text-text-muted">kilp-gateway — live interception</span>
            </div>
            <div className="p-5 text-left font-mono text-sm leading-7 overflow-x-auto">
              {codeLines.map((line, i) => (
                <div
                  key={i}
                  className="code-line"
                  style={{ animationDelay: line.delay }}
                >
                  <span className="text-text-muted select-none">{line.prefix}</span>
                  <span className={line.color}>{line.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
