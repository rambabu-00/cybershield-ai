-- 0002_rls_policies.sql
-- Row Level Security: scans are private per-user; knowledge base is
-- read-only for authenticated clients (writes happen via migrations/
-- admin tooling only, never from user input, to prevent RAG poisoning).

alter table public.email_scans enable row level security;
alter table public.knowledge_documents enable row level security;

-- ---------------------------------------------------------------------
-- email_scans policies
-- ---------------------------------------------------------------------
create policy "Users can view their own scans"
  on public.email_scans
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own scans"
  on public.email_scans
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete their own scans"
  on public.email_scans
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- No update policy: scans are immutable analysis records once created.

-- ---------------------------------------------------------------------
-- knowledge_documents policies
-- ---------------------------------------------------------------------
-- Any authenticated user can read the knowledge base (needed for RAG
-- retrieval to work from the client-invoked Edge Function context).
create policy "Authenticated users can read knowledge documents"
  on public.knowledge_documents
  for select
  to authenticated
  using (true);

-- Deliberately no insert/update/delete policy for regular roles.
-- Knowledge base is seeded via migrations (0003) or the service role
-- key from a trusted admin context only - never from user-submitted
-- content, which would let an attacker poison the RAG corpus.
