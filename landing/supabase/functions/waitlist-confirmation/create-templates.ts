/**
 * One-time script: creates 5 role-specific waitlist email templates in Resend.
 *
 * Usage:
 *   RESEND_API_KEY=re_xxx deno run --allow-net create-templates.ts
 *
 * After running, copy the printed template IDs into TEMPLATE_IDS in index.ts
 * (or set them as Supabase secrets).
 */

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
if (!RESEND_API_KEY) {
  console.error('Set RESEND_API_KEY env var')
  Deno.exit(1)
}

// ── Shared styles ──────────────────────────────────────────────────────────────

const baseStyles = {
  body: 'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; margin: 0; padding: 0; background-color: #f9fafb;',
  wrapper: 'max-width: 560px; margin: 0 auto; padding: 40px 24px;',
  card: 'background-color: #ffffff; border-radius: 12px; padding: 40px 32px; border: 1px solid #e5e7eb;',
  p: 'margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #1f2937;',
  pLast: 'margin: 0; font-size: 15px; line-height: 1.6; color: #1f2937;',
  sig: 'margin: 24px 0 0; font-size: 15px; line-height: 1.6; color: #1f2937;',
  link: 'color: #1f2937; text-decoration: underline;',
  divider: 'border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;',
  footer: 'margin: 24px 0 0; font-size: 12px; line-height: 1.5; color: #9ca3af; text-align: center;',
  badge: 'display: inline-block; font-size: 11px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; padding: 4px 10px; border-radius: 4px; margin: 0 0 20px;',
}

// ── Template builder ───────────────────────────────────────────────────────────

function buildTemplate(opts: {
  badgeText: string
  badgeColor: string
  badgeBg: string
  valueParagraph: string
  ctaParagraph: string
}): string {
  return `<!doctype html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="${baseStyles.body}">
  <div style="${baseStyles.wrapper}">
    <div style="${baseStyles.card}">
      <span style="${baseStyles.badge} color: ${opts.badgeColor}; background-color: ${opts.badgeBg};">
        ${opts.badgeText}
      </span>
      <p style="${baseStyles.p}">Hi {{{NAME}}},</p>
      <p style="${baseStyles.p}">Thanks for requesting early access to Kilp. You&rsquo;re on the list.</p>
      <p style="${baseStyles.p}">${opts.valueParagraph}</p>
      <hr style="${baseStyles.divider}" />
      <p style="${baseStyles.p}">${opts.ctaParagraph}</p>
      <p style="${baseStyles.pLast}">In the meantime, you can keep an eye on <a href="https://kilp.eu" style="${baseStyles.link}">kilp.eu</a> &mdash; we update it as we ship.</p>
      <p style="${baseStyles.sig}">Eli<br />Kilp</p>
    </div>
    <p style="${baseStyles.footer}">
      Kilp O&Uuml; &middot; Tallinn, Estonia<br />
      You received this because you requested early access at kilp.eu.
    </p>
  </div>
</body>
</html>`
}

// ── Role-specific templates ────────────────────────────────────────────────────

interface TemplateConfig {
  name: string
  subject: string
  html: string
  variables: { name: string; fallback: string }[]
}

const templates: TemplateConfig[] = [
  {
    name: 'waitlist-cto',
    subject: 'Kilp + {{{COMPANY}}}: deploy AI without the compliance gamble',
    html: buildTemplate({
      badgeText: 'Executive Access',
      badgeColor: '#7c3aed',
      badgeBg: '#f5f3ff',
      valueParagraph:
        'You&rsquo;re evaluating whether AI can ship safely at {{{COMPANY}}}. Most teams spend a quarter building guardrails that still leave a 2% failure rate. Kilp is a single API layer that mathematically grades every LLM output before it reaches your users &mdash; deterministic, auditable, deployed in an afternoon. No new infrastructure, no retraining your models, no procurement cycle.',
      ctaParagraph:
        'When your sandbox slot opens, you&rsquo;ll get credentials and a 15-minute orientation call. If you want to fast-track that, reply with the use case you&rsquo;re evaluating and I&rsquo;ll bump you up.',
    }),
    variables: [
      { key: 'NAME', type: 'string', fallback: 'there' },
      { key: 'COMPANY', type: 'string', fallback: 'your team' },
    ],
  },
  {
    name: 'waitlist-engineering-lead',
    subject: 'Kilp + {{{COMPANY}}}: one API call to compliance-grade AI',
    html: buildTemplate({
      badgeText: 'Engineering Preview',
      badgeColor: '#0369a1',
      badgeBg: '#f0f9ff',
      valueParagraph:
        'Your team keeps its stack. Kilp sits between your UI and the LLM &mdash; one API call, structured JSON out, Pydantic validation on the response. We handle PII masking, rule injection, and deterministic compliance grading so your engineers don&rsquo;t have to build that from scratch. BYOK means {{{COMPANY}}} keeps its own LLM keys; we never touch your inference costs.',
      ctaParagraph:
        'When your slot opens, you&rsquo;ll get sandbox credentials and a quick-start guide. If you want to share your integration architecture ahead of time, just reply &mdash; I&rsquo;ll make sure the sandbox is configured for it.',
    }),
    variables: [
      { key: 'NAME', type: 'string', fallback: 'there' },
      { key: 'COMPANY', type: 'string', fallback: 'your team' },
    ],
  },
  {
    name: 'waitlist-compliance-officer',
    subject: 'Kilp + {{{COMPANY}}}: deterministic audit trails for every AI output',
    html: buildTemplate({
      badgeText: 'Compliance Preview',
      badgeColor: '#b45309',
      badgeBg: '#fffbeb',
      valueParagraph:
        'Every AI output at {{{COMPANY}}} will get a deterministic compliance grade and an immutable audit log &mdash; not a probabilistic confidence score, a mathematical pass/fail against your own corporate rules. EU AI Act high-risk enforcement is now December 2027 &mdash; the Omnibus confirmed the direction, giving you runway to get ahead. Kilp gives you the evidence trail regulators will ask for: full reasoning traces, PII masking receipts, and rule-by-rule validation records.',
      ctaParagraph:
        'When your sandbox slot opens, I&rsquo;ll walk you through the audit dashboard personally. If you have specific regulatory frameworks you&rsquo;re mapping to (MiCA, DORA, GDPR Art.&nbsp;22), reply and I&rsquo;ll preconfigure the rules engine.',
    }),
    variables: [
      { key: 'NAME', type: 'string', fallback: 'there' },
      { key: 'COMPANY', type: 'string', fallback: 'your team' },
    ],
  },
  {
    name: 'waitlist-software-engineer',
    subject: 'Your Kilp sandbox is coming — here\'s what to expect',
    html: buildTemplate({
      badgeText: 'Developer Preview',
      badgeColor: '#047857',
      badgeBg: '#ecfdf5',
      valueParagraph:
        'Here&rsquo;s what you&rsquo;ll get: a FastAPI gateway, structured JSON output with Pydantic models, vector DB rule injection, and a deterministic logic gate that grades LLM responses before they hit your frontend. BYOK &mdash; pass your own OpenAI or Claude key, we handle the compliance math. You&rsquo;ll have it running locally before your coffee gets cold.',
      ctaParagraph:
        'When your slot opens, you&rsquo;ll get API credentials and a quick-start repo. If you want early access to the docs or have a specific integration in mind, just reply.',
    }),
    variables: [
      { key: 'NAME', type: 'string', fallback: 'there' },
      { key: 'COMPANY', type: 'string', fallback: 'your team' },
    ],
  },
  {
    name: 'waitlist-general',
    subject: 'You\'re on the Kilp early access list',
    html: buildTemplate({
      badgeText: 'Early Access',
      badgeColor: '#374151',
      badgeBg: '#f3f4f6',
      valueParagraph:
        'Kilp is a lightweight API layer that sits between your AI interface and the LLM, mathematically validating every response before it reaches your users. No retraining, no new infrastructure &mdash; {{{COMPANY}}} keeps its existing stack and LLM keys. We handle PII masking, corporate rule enforcement, and immutable audit logging.',
      ctaParagraph:
        'When your sandbox slot opens, you&rsquo;ll get an invite from this address with credentials and a short orientation. If you have a specific use case in mind, just reply and tell me about it &mdash; I read every response.',
    }),
    variables: [
      { key: 'NAME', type: 'string', fallback: 'there' },
      { key: 'COMPANY', type: 'string', fallback: 'your team' },
    ],
  },
]

// ── Create templates via Resend API ────────────────────────────────────────────

async function createTemplate(cfg: TemplateConfig) {
  const res = await fetch('https://api.resend.com/templates', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: cfg.name,
      subject: cfg.subject,
      html: cfg.html,
      variables: cfg.variables,
    }),
  })

  if (!res.ok) {
    const detail = await res.text()
    console.error(`FAILED [${cfg.name}]:`, res.status, detail)
    return null
  }

  const data = await res.json()
  return { name: cfg.name, id: data.id }
}

console.log('Creating 5 waitlist templates in Resend...\n')

const results = []
for (const t of templates) {
  const result = await createTemplate(t)
  if (result) {
    results.push(result)
    console.log(`  ✓ ${result.name} → ${result.id}`)
  }
}

console.log('\n── Copy these into your edge function or Supabase secrets ──\n')
console.log('const TEMPLATE_IDS: Record<string, string> = {')
for (const r of results) {
  const key = r.name.replace('waitlist-', '').replace(/-/g, '_')
  console.log(`  '${key}': '${r.id}',`)
}
console.log('}')
