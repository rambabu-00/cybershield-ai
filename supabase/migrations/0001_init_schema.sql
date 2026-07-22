-- 0001_init_schema.sql
-- CyberShield AI: core schema for scans and RAG knowledge base

create extension if not exists vector;
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- email_scans: one row per analyzed email, owned by the submitting user
-- ---------------------------------------------------------------------
create table if not exists public.email_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),

  subject text not null,
  sender text not null,
  email_body text not null,
  headers text,

  classification text not null check (classification in ('safe', 'suspicious', 'phishing')),
  confidence numeric not null check (confidence >= 0 and confidence <= 100),
  risk text not null check (risk in ('low', 'medium', 'high', 'critical')),
  trust_score numeric not null check (trust_score >= 0 and trust_score <= 100),
  summary text not null,

  reasons jsonb not null default '[]'::jsonb,
  suspicious_indicators jsonb not null default '[]'::jsonb,
  advice jsonb not null default '[]'::jsonb,
  analysis jsonb not null default '{}'::jsonb
);

create index if not exists email_scans_user_id_idx on public.email_scans (user_id);
create index if not exists email_scans_created_at_idx on public.email_scans (created_at desc);

-- ---------------------------------------------------------------------
-- knowledge_documents: RAG corpus of phishing examples & guidance
-- Embedding dimension 768 matches Gemini's text-embedding-004 model.
-- ---------------------------------------------------------------------
create table if not exists public.knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  content text not null,
  embedding vector(768),
  created_at timestamptz not null default now()
);

-- ivfflat index for fast approximate nearest-neighbour search.
-- Requires ANALYZE after bulk inserts for good query plans.
create index if not exists knowledge_documents_embedding_idx
  on public.knowledge_documents
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);
