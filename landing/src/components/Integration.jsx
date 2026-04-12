const patterns = [
  {
    title: 'Direct BYOK',
    description: 'Bring your own API key. Kilp intercepts calls to any model without touching your credentials.',
    diagram: (
      <div className="font-mono text-xs space-y-1 mb-6">
        <div className="text-text-secondary">your-app</div>
        <div className="text-text-muted/50 pl-2">│ api_key: sk-...your-key</div>
        <div className="text-text-muted/50 pl-2">▼</div>
        <div className="text-accent-cyan">kilp-gateway</div>
        <div className="text-text-muted/50 pl-2">▼</div>
        <div className="text-text-secondary">openai / anthropic / llama</div>
      </div>
    ),
  },
  {
    title: 'Proxy / Sidecar',
    description: 'Deploy as a reverse proxy or sidecar container. Zero code changes to your existing stack.',
    diagram: (
      <div className="font-mono text-xs space-y-1 mb-6">
        <div className="text-text-secondary">existing-service</div>
        <div className="text-text-muted/50 pl-2">│ base_url: kilp.internal</div>
        <div className="text-text-muted/50 pl-2">▼</div>
        <div className="text-accent-cyan">kilp-sidecar<span className="text-text-muted ml-1">:8443</span></div>
        <div className="text-text-muted/50 pl-2">▼</div>
        <div className="text-text-secondary">upstream LLM</div>
      </div>
    ),
  },
  {
    title: 'SDK Wrapper',
    description: 'Drop-in Python or JS wrapper. Two lines of code to route through Kilp. No consultants, no procurement cycles, no months-long implementation.',
    diagram: (
      <div className="font-mono text-xs mb-6 space-y-0.5">
        <div className="text-text-muted"># Python</div>
        <div>
          <span className="text-accent-blue">from</span>
          <span className="text-text-secondary"> kilp </span>
          <span className="text-accent-blue">import</span>
          <span className="text-text-secondary"> wrap</span>
        </div>
        <div>
          <span className="text-text-secondary">client = wrap(</span>
          <span className="text-accent-emerald">openai</span>
          <span className="text-text-secondary">)</span>
        </div>
      </div>
    ),
  },
]

export default function Integration() {
  return (
    <section id="integration" className="py-28 border-t border-border" style={{ scrollMarginTop: '5rem' }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-20 max-w-2xl reveal">
          <p className="text-sm uppercase tracking-[0.3em] text-accent-emerald font-medium font-mono mb-4">
            Integration
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold tracking-tight text-text-primary">
            Live in Days, Not Months
          </h2>
          <p className="mt-4 text-text-secondary text-lg">
            No professional services required. Model-agnostic, infrastructure-agnostic — three deployment patterns that fit your existing stack. No legal team sign-off, no consultant onboarding, no six-month implementation project.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {patterns.map((pattern, i) => (
            <div
              key={i}
              className="reveal rounded-2xl border border-border bg-surface-overlay p-8 hover:border-border-light transition-colors flex flex-col"
              style={{ transitionDelay: `${i * 0.1}s` }}
            >
              <div className="h-[8.75rem]">{pattern.diagram}</div>
              <h3 className="font-display font-semibold text-text-primary text-lg mb-2">{pattern.title}</h3>
              <p className="text-text-secondary text-sm leading-relaxed">{pattern.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
