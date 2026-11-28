export default function SocialProof() {
  // Honest positioning for a pre-launch product: state the standards Kilp is built
  // for rather than claiming customers that don't exist yet.
  const marks = ['EU AI Act', 'GDPR Article 22', 'DORA', 'Fail-closed by design']

  return (
    <section className="py-16 border-t border-border">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center reveal">
        <p className="text-text-muted text-sm uppercase tracking-[0.25em] font-mono mb-8">
          Built EU-first for the standards that matter
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          {marks.map((m) => (
            <span
              key={m}
              className="text-text-secondary text-sm sm:text-base font-display font-semibold tracking-tight"
            >
              {m}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
