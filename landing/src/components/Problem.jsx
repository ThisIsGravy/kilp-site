export default function Problem() {
  return (
    <section id="problem" className="py-28 border-t border-border" style={{ scrollMarginTop: '5rem' }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-20 max-w-2xl reveal">
          <p className="text-sm uppercase tracking-[0.3em] text-accent-rose font-medium font-mono mb-4">
            The Risk
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold tracking-tight text-text-primary">
            Why "Good Enough" AI Isn't Compliant AI
          </h2>
        </div>

        {/* Asymmetric layout: one large card + two stacked */}
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 reveal">
          {/* Primary card — FinTech trap gets the spotlight */}
          <div className="rounded-2xl border border-border bg-surface-overlay p-10 lg:p-12 flex flex-col justify-end">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent-rose mb-4">
              The FinTech Trap
            </p>
            <div className="mb-6">
              <span className="text-6xl lg:text-7xl font-display font-black text-text-primary">2%</span>
              <span className="text-text-muted text-lg ml-3">hallucination rate</span>
            </div>
            <p className="text-text-secondary text-base leading-relaxed max-w-md">
              A 2% hallucination rate means 20,000 wrong answers per million queries. Under DORA and the EU AI Act, that's not a rounding error — it's a supervisory event with seven-figure fines.
            </p>
          </div>

          {/* Secondary stack */}
          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-border bg-surface-overlay p-8 flex-1">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent-amber mb-3">
                The LegalTech Trap
              </p>
              <div className="mb-4">
                <span className="text-3xl font-display font-black text-text-primary">100%</span>
                <span className="text-text-muted text-sm ml-2">confident fabrication</span>
              </div>
              <p className="text-text-secondary text-sm leading-relaxed">
                LLMs fabricate case law with perfect confidence. The EU AI Act classifies legal AI as high-risk. One hallucinated citation is both malpractice and a compliance breach.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface-overlay p-8 flex-1">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent-cyan mb-3">
                The Disclaimer Fallacy
              </p>
              <div className="mb-4">
                <span className="text-3xl font-display font-black text-text-primary">ToS ≠</span>
                <span className="text-text-muted text-sm ml-2">compliance</span>
              </div>
              {/* TODO: Eli — if you want to name Rainbird Technologies specifically here, this is the place. Currently kept implicit as "knowledge-graph and UK/FCA-centric vendors". */}
              <p className="text-text-secondary text-sm leading-relaxed">
                "Not financial advice" in your Terms of Service doesn't satisfy GDPR Article 22 or EU AI Act obligations. Knowledge-graph and UK/FCA-centric vendors weren't designed for EU law — and take months of consultant-led rollout to get live. Kilp is Estonia-incorporated, built EU-first, and deploys in days without a professional services engagement. DORA is live. EU AI Act high-risk enforcement hits December 2027 — the Omnibus confirmed the direction, only the date moved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
