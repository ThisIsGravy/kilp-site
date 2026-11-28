# waitlist-confirmation

Edge Function that sends a Resend confirmation email when someone signs up via the landing page form.

## Flow

1. `EmailCapture.jsx` inserts the row into `public.waitlist`.
2. On a successful insert, the client calls `supabase.functions.invoke('waitlist-confirmation', { body })` (fire-and-forget — a delivery failure does not regress the UX).
3. This function validates the payload and POSTs to `https://api.resend.com/emails`.

## Setup

### 1. Domain verification (Resend)

In the Resend dashboard, add `kilp.eu` and copy the DNS records it generates. Add them at your DNS provider (verbatim — TXT/CNAME values are case-sensitive):

| Type  | Host                          | Notes                                  |
| ----- | ----------------------------- | -------------------------------------- |
| MX    | `send.kilp.eu`                | priority 10, points to Amazon SES      |
| TXT   | `send.kilp.eu`                | SPF: `v=spf1 include:amazonses.com ~all` |
| TXT   | `resend._domainkey.kilp.eu`   | DKIM key issued by Resend              |
| TXT   | `_dmarc.kilp.eu`              | `v=DMARC1; p=none;` (recommended)      |

Verification typically takes a few minutes; some providers (Cloudflare, Squarespace) can take an hour. The dashboard shows `Verified` once propagation finishes — only then will sends from `eli@kilp.eu` succeed.

### 2. Supabase secret

```sh
supabase secrets set RESEND_API_KEY=re_your_real_key_here
```

Optional overrides (defaults shown):

```sh
supabase secrets set WAITLIST_FROM='Eli at Kilp <eli@kilp.eu>'
supabase secrets set WAITLIST_REPLY_TO='eli@kilp.eu'
```

### 3. Deploy

From the `landing/` directory:

```sh
supabase login
supabase link --project-ref <your-project-ref>
supabase functions deploy waitlist-confirmation
```

`verify_jwt = false` is set in `supabase/config.toml`, so the function accepts calls authenticated only by the anon key (which the browser sends automatically through `supabase.functions.invoke`).

### 4. Smoke test

```sh
curl -i -X POST \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"you@example.com","company":"Test","role":"CTO"}' \
  https://<project-ref>.supabase.co/functions/v1/waitlist-confirmation
```

Expect `200 {"ok":true,"id":"..."}`. Tail logs with `supabase functions logs waitlist-confirmation --follow` if you need to debug.
