const steps = [
  {
    num: '01',
    title: 'User Prompt',
    subtitle: 'Ingestion',
    description: 'Raw prompt enters the Kilp gateway from any enterprise application or orchestration framework.',
  },
  {
    num: '02',
    title: 'PII Scrubber',
    subtitle: 'Sanitization',
    description: 'Regex and NER-based detection strips emails, IBANs, SSNs, and names before the prompt leaves your perimeter.',
  },
  {
    num: '03',
    title: 'Rule Fetcher + LLM',
    subtitle: 'Constrained Inference',
    description: 'Compliance rules are injected into the prompt. The LLM responds within hard-coded policy boundaries.',
  },
  {
    num: '04',
    title: 'Logic Validator',
    subtitle: 'Deterministic Grading',
    description: 'Output is graded against rule constraints. Failed responses are blocked and logged — never forwarded to the user. If the answer isn\'t certain, it\'s blocked. That\'s fail-closed, not "probably fine."',
  },
  {
    num: '05',
    title: 'Verified Answer',
    subtitle: 'Audit Trace',
    description: 'Only compliant responses reach the user. Every interaction generates an immutable JSON audit log.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-28 border-t border-border" style={{ scrollMarginTop: '5rem' }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-20 max-w-2xl reveal">
          <p className="text-sm uppercase tracking-[0.3em] text-accent-cyan font-medium font-mono mb-4">
            Architecture
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold tracking-tight text-text-primary">
            How Kilp Works
          </h2>
          <p className="mt-4 text-text-secondary text-lg">
            Five-stage deterministic pipeline. Fail-closed by default — uncertain outputs are blocked, not guessed. Unlike LLM-only systems that hallucinate with confidence, Kilp never returns a certain-sounding wrong answer.
          </p>
        </div>

        {/* Pipeline as a numbered list — clean, technical, not a card grid */}
        <div className="reveal space-y-0">
          {steps.map((step, i) => (
            <div
              key={i}
              className={`flex gap-6 sm:gap-10 py-8 ${i < steps.length - 1 ? 'border-b border-border' : ''}`}
            >
              <div className="shrink-0 w-16 sm:w-20">
                <span className="font-mono text-2xl sm:text-3xl font-bold text-text-muted/40">{step.num}</span>
              </div>
              <div>
                <div className="flex items-baseline gap-3 mb-1">
                  <h3 className="font-display font-semibold text-text-primary text-lg">{step.title}</h3>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted">
                    {step.subtitle}
                  </span>
                </div>
                <p className="text-text-secondary text-sm leading-relaxed max-w-lg">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
