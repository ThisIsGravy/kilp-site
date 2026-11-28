import { corsHeaders } from '../_shared/cors.ts'

interface SignupPayload {
  name?: string
  company?: string
  role?: string
  email?: string
}

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
const FROM_ADDRESS = Deno.env.get('WAITLIST_FROM') ?? 'Eli at Kilp <eli@kilp.eu>'
const REPLY_TO = Deno.env.get('WAITLIST_REPLY_TO') ?? 'eli@kilp.eu'

// ── Template IDs ───────────────────────────────────────────────────────────────
// Created by create-templates.ts — replace these with your actual IDs after
// running the script, or set them as Supabase secrets and read from env.

const TEMPLATE_IDS: Record<string, string> = {
  'CTO':                Deno.env.get('TPL_CTO')                ?? '7351b934-5c18-46cb-b3e9-d39bdc503026',
  'Engineering Lead':   Deno.env.get('TPL_ENGINEERING_LEAD')    ?? '35942215-cee4-4fe4-974a-9f1558e18feb',
  'Compliance Officer': Deno.env.get('TPL_COMPLIANCE_OFFICER')  ?? '44b0e868-c920-403c-b750-16b588ccd71f',
  'Software Engineer':  Deno.env.get('TPL_SOFTWARE_ENGINEER')   ?? 'd68c2cb6-a6e3-4234-a132-697d9ce3fcef',
  'Other':              Deno.env.get('TPL_GENERAL')             ?? 'a350e7f8-ba8b-42f6-8286-10ba283852f8',
}

const DEFAULT_TEMPLATE = TEMPLATE_IDS['Other']

// ── Helpers ────────────────────────────────────────────────────────────────────

function firstName(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return ''
  return trimmed.split(/\s+/)[0]
}

function templateIdForRole(role: string): string {
  return TEMPLATE_IDS[role] ?? DEFAULT_TEMPLATE
}

// ── Handler ────────────────────────────────────────────────────────────────────

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (!RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set')
    return new Response(JSON.stringify({ error: 'email provider not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  let payload: SignupPayload
  try {
    payload = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'invalid json' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const email = (payload.email ?? '').trim()
  const name = firstName(payload.name ?? '')
  const company = (payload.company ?? '').trim()
  const role = (payload.role ?? '').trim()

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return new Response(JSON.stringify({ error: 'valid email required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const templateId = templateIdForRole(role)

  const resendResponse = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: FROM_ADDRESS,
      to: [email],
      reply_to: REPLY_TO,
      template: {
        id: templateId,
        variables: {
          NAME: name || undefined,
          COMPANY: company || undefined,
        },
      },
    }),
  })

  if (!resendResponse.ok) {
    const detail = await resendResponse.text()
    console.error('resend send failed', resendResponse.status, detail)
    return new Response(JSON.stringify({ error: 'email send failed' }), {
      status: 502,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const result = await resendResponse.json()
  return new Response(JSON.stringify({ ok: true, id: result.id ?? null }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
