-- Waitlist table for the landing EmailCapture form.
-- Apply with: supabase db push   (project already linked in supabase/.temp)

create table if not exists public.waitlist (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null,
  company    text not null,
  role       text,
  email      text not null
);

-- One signup per email.
create unique index if not exists waitlist_email_key on public.waitlist (lower(email));

-- RLS: the landing form uses the public anon key. Allow anonymous INSERTs only;
-- never allow anon SELECT/UPDATE/DELETE (leads are read via the service role).
alter table public.waitlist enable row level security;

drop policy if exists "anon can join waitlist" on public.waitlist;
create policy "anon can join waitlist"
  on public.waitlist for insert
  to anon
  with check (true);

-- Note: EmailCapture.jsx also invokes an optional edge function
-- `waitlist-confirmation` (confirmation email). It's best-effort — the insert
-- above is what captures the lead. Create that function separately if desired:
--   supabase functions new waitlist-confirmation
