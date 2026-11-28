import { useState } from 'react'
import { supabase } from '../lib/supabase'

// Fallback contact so leads are never silently dropped when the backend is unset.
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || 'hello@kilp.eu'

export default function EmailCapture() {
  const [form, setForm] = useState({ name: '', company: '', role: '', email: '' })
  const [status, setStatus] = useState('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('submitting')
    setErrorMsg('')

    try {
      if (!supabase) {
        // Backend not configured — do NOT fake success; fall back to email.
        throw new Error('unconfigured')
      }
      const { error } = await supabase.from('waitlist').insert([
        {
          name: form.name,
          company: form.company,
          role: form.role,
          email: form.email,
        },
      ])
      if (error) throw error

      supabase.functions
        .invoke('waitlist-confirmation', {
          body: {
            name: form.name,
            company: form.company,
            role: form.role,
            email: form.email,
          },
        })
        .catch((fnErr) => {
          console.error('waitlist-confirmation invoke failed', fnErr)
        })
      setStatus('success')
    } catch (err) {
      setStatus('error')
      setErrorMsg(
        err.message === 'unconfigured'
          ? "Our signup form is briefly unavailable. Email us and we'll add you manually:"
          : err.message || 'Something went wrong. Please try again.'
      )
    }
  }

  const mailtoHref =
    `mailto:${CONTACT_EMAIL}` +
    `?subject=${encodeURIComponent('Kilp early access request')}` +
    `&body=${encodeURIComponent(
      `Name: ${form.name}\nCompany: ${form.company}\nRole: ${form.role}\nEmail: ${form.email}`
    )}`

  return (
    <section id="waitlist" className="py-28 border-t border-border" style={{ scrollMarginTop: '5rem' }}>
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 reveal">
          <p className="text-sm uppercase tracking-[0.3em] text-text-muted font-medium font-mono mb-4">
            Early Access
          </p>
          <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-text-primary">
            Get Early Access
          </h2>
          <p className="mt-4 text-text-secondary text-lg">
            5,000 free reasoning cycles. No credit card, no procurement cycle, no legal sign-off. EU AI Act high-risk enforcement is December 2027 — 18 months disappears fast when enterprise procurement takes 6.
          </p>
        </div>

        {status === 'success' ? (
          <div className="reveal visible rounded-2xl border border-border p-8">
            <h3 className="font-display font-semibold text-text-primary text-xl mb-2">You're on the list.</h3>
            <p className="text-text-secondary">
              We'll invite you to the sandbox when your slot opens.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="reveal space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-text-secondary mb-1.5">
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-border bg-surface-overlay text-text-primary placeholder:text-text-muted focus:border-border-light focus:outline-none transition-colors text-sm"
                placeholder="Jane Doe"
              />
            </div>

            <div>
              <label htmlFor="company" className="block text-sm font-medium text-text-secondary mb-1.5">
                Company
              </label>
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

            <div>
              <label htmlFor="role" className="block text-sm font-medium text-text-secondary mb-1.5">
                Role
              </label>
              <select
                id="role"
                name="role"
                required
                value={form.role}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-border bg-surface-overlay text-text-primary focus:border-border-light focus:outline-none transition-colors text-sm appearance-none cursor-pointer"
              >
                <option value="" disabled>Select your role</option>
                <option value="Engineering Lead">Engineering Lead</option>
                <option value="Compliance Officer">Compliance Officer</option>
                <option value="CTO">CTO</option>
                <option value="Software Engineer">Software Engineer</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-secondary mb-1.5">
                Work Email
              </label>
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

            {status === 'error' && (
              <p className="text-accent-rose text-sm">
                {errorMsg}{' '}
                <a href={mailtoHref} className="underline hover:text-text-primary">
                  {CONTACT_EMAIL}
                </a>
              </p>
            )}

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="w-full bg-white text-black py-3.5 rounded-lg font-semibold text-sm transition-colors hover:bg-white/90 disabled:bg-white/5 disabled:text-white/70 disabled:cursor-not-allowed cursor-pointer"
            >
              {status === 'submitting' ? 'Submitting...' : 'Request Early Access'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
