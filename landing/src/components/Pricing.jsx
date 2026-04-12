const tiers = [
  {
    name: 'Developer Sandbox',
    price: 'Free',
    period: '',
    description: 'Get started with Kilp\'s EU-ready compliance pipeline. No credit card, no legal sign-off needed.',
    features: [
      '5,000 reasoning cycles / month',
      'Single tenant',
      'All compliance rules',
      'Full audit trail',
      'Community support',
    ],
    cta: 'Start Free',
    ctaHref: '/sandbox',
    highlighted: false,
  },
  {
    name: 'Growth / Scale-Up',
    price: '€499 – €1,499',
    period: '/month',
    description: 'For EU-regulated teams shipping AI in production. GDPR, DORA, and EU AI Act rules out of the box. Soft-capped overage — no surprise bills.',
    features: [
      'Up to 100,000 reasoning cycles / month',
      'Multi-tenant isolation',
      'Custom rule authoring',
      'Priority email support',
      'Webhook integrations',
      'SSO (SAML)',
    ],
    cta: 'Get Started',
    ctaHref: '/sandbox',
    highlighted: true,
  },
  {
    name: 'Enterprise VPC',
    price: '€85,000+',
    period: '/year',
    description: 'Dedicated infrastructure in your cloud — EU data residency guaranteed. Full sovereignty, full compliance.',
    features: [
      'Unlimited reasoning cycles',
      'Dedicated VPC deployment',
      'Custom SLA (99.95%+)',
      'On-prem option available',
      'Dedicated solutions engineer',
      'SOC 2 Type II audit support',
    ],
    cta: 'Talk to Us',
    ctaHref: '/sandbox',
    highlighted: false,
  },
]

export default function Pricing() {
  return (
    <section id="pricing" className="py-28 border-t border-border" style={{ scrollMarginTop: '5rem' }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-20 max-w-2xl reveal">
          <p className="text-sm uppercase tracking-[0.3em] text-text-muted font-medium font-mono mb-4">
            Pricing
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold tracking-tight text-text-primary">
            Transparent Pricing. No Professional Services Required.
          </h2>
          <p className="mt-4 text-text-secondary text-lg">
            Start free and upgrade when you're ready. No implementation fees, no consultant retainers, no surprise bills — less than one senior engineer's monthly salary for full EU AI Act, GDPR, and DORA coverage.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-start">
          {tiers.map((tier, i) => (
            <div
              key={i}
              className={`reveal rounded-2xl border p-8 transition-colors ${
                tier.highlighted
                  ? 'border-border-light bg-surface-raised relative'
                  : 'border-border bg-surface-overlay'
              }`}
              style={{ transitionDelay: `${i * 0.1}s` }}
            >
              {tier.highlighted && (
                <div className="absolute -top-3 left-6">
                  <span className="bg-white text-black text-xs font-mono font-medium px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}

              <h3 className="font-display font-semibold text-text-primary text-lg mb-2">{tier.name}</h3>
              <div className="mb-4">
                <span className="text-3xl font-display font-black text-text-primary">{tier.price}</span>
                {tier.period && <span className="text-text-muted text-sm">{tier.period}</span>}
              </div>
              <p className="text-text-secondary text-sm mb-6 leading-relaxed">{tier.description}</p>

              <ul className="space-y-3 mb-8">
                {tier.features.map((feature, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm text-text-secondary">
                    <svg className="w-4 h-4 text-text-muted mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>

              <a
                href={tier.ctaHref}
                className={`block text-center py-3 px-6 rounded-lg font-semibold text-sm transition-colors cursor-pointer ${
                  tier.highlighted
                    ? 'bg-white text-black hover:bg-white/90'
                    : 'border border-border-light hover:border-text-muted text-text-primary'
                }`}
              >
                {tier.cta}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
