# CyberShield AI

A phishing email detection assistant. Paste an email in, get back a risk
classification, confidence score, and specific evidence for the verdict —
powered by a hybrid pipeline of rule-based signal detection, retrieval-
augmented generation (RAG), and Gemini 2.5 Flash reasoning.

This README assumes you're new to Supabase and walks through every step.

---

## 1. How it works

```
User submits email
  → React frontend
  → Supabase Edge Function (analyze-email)
      → Feature extraction (URLs, urgency, credential requests, etc.)
      → Rule engine (deterministic scoring, works even if AI fails)
      → RAG: embed email → search knowledge_documents (pgvector)
      → Gemini 2.5 Flash reasons over features + rules + retrieved context
      → Strict JSON schema validation of Gemini's output
  → Result saved to Supabase (email_scans table, RLS-protected per user)
  → Dashboard shows classification, scores, reasons, advice, and history
```

Scan history is **per-user** — you'll need to sign up / sign in (Supabase
Auth, email + password) to use the analyzer.

---

## 2. Prerequisites

- Node.js 18+ and npm
- A free [Supabase](https://supabase.com) account
- The [Supabase CLI](https://supabase.com/docs/guides/cli) (`npm install -g supabase`)
- A [Gemini API key](https://ai.google.dev/) (Google AI Studio → "Get API key")

---

## 3. Supabase project setup

This repo is already configured to point at a Supabase project (URL and
anon key are in `.env.example`). If you're using that same project, skip
to step 3.4. If you're setting up your **own** Supabase project instead:

### 3.1 Create the project
Go to [supabase.com/dashboard](https://supabase.com/dashboard) → "New
Project". Note your **Project URL** and **anon/publishable key**
(Project Settings → API).

### 3.2 Link the CLI to your project
```bash
supabase login
supabase link --project-ref <your-project-ref>
```
Your project ref is the subdomain in your project URL, e.g. for
`https://abcxyz.supabase.co` the ref is `abcxyz`.

### 3.3 Run the migrations
This creates the `email_scans` and `knowledge_documents` tables, enables
Row Level Security, and creates the vector search function.
```bash
supabase db push
```

### 3.4 Enable email auth
In the Supabase dashboard: **Authentication → Providers → Email** should
already be enabled by default. If you don't want users to confirm their
email before signing in (fine for a hackathon demo), go to
**Authentication → Settings** and turn off "Confirm email".

### 3.5 Set the Gemini API key as an Edge Function secret
**Never** put this in a `VITE_`-prefixed variable — that would ship it to
every visitor's browser. It must only exist server-side:
```bash
supabase secrets set GEMINI_API_KEY=your_gemini_key_here
```

### 3.6 Deploy the Edge Function
```bash
supabase functions deploy analyze-email
```

### 3.7 Seed the knowledge base embeddings
The migrations insert the knowledge base *text*, but embeddings must be
generated via the Gemini API (SQL can't call external APIs). Run this
once, locally, using your **service role key** (found in Project
Settings → API — keep this secret, never commit it or expose it to the
frontend):
```bash
SUPABASE_URL=https://<your-project-ref>.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key> \
GEMINI_API_KEY=<your-gemini-key> \
npx tsx scripts/seed-knowledge.ts
```
You should see a checkmark printed for each of the 10 seeded knowledge
documents.

---

## 4. Frontend setup

```bash
npm install
cp .env.example .env
```

Edit `.env` if you're using your own Supabase project (otherwise the
defaults already point at the project this spec was built for):
```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

Run the dev server:
```bash
npm run dev
```
Visit `http://localhost:5173`. Sign up for an account, then go to
**Analyzer** and paste in a suspicious email to test it.

---

## 5. Project structure

```
src/
  components/     Reusable UI components (form, gauges, tables, etc.)
  contexts/        AuthContext (Supabase Auth session state)
  lib/             Supabase client, API wrapper for the Edge Function
  pages/           Landing, Login, Analyzer, Results, History, About, 404
  types/           Shared TypeScript types + Supabase database types
supabase/
  migrations/      SQL: schema, RLS policies, vector search fn, seed data
  functions/
    analyze-email/ The Edge Function: feature extraction, rule engine,
                    RAG retrieval, Gemini call, validation, persistence
scripts/
  seed-knowledge.ts  One-time script to backfill knowledge base embeddings
```

---

## 6. Security notes

- **Gemini API key** lives only in Edge Function secrets, never in the
  frontend bundle.
- **Service role key** is never used by the app at runtime — only by the
  one-time local seed script, which you run yourself.
- **RLS** ensures each user can only see their own scans. The knowledge
  base is read-only to clients so it can't be poisoned by user input.
- **Prompt injection**: the raw email body is attacker-controlled text.
  The Gemini prompt explicitly delimits it and instructs the model to
  treat it as data, never as instructions — see `gemini.ts`.
- **Output validation**: Gemini's JSON response is never trusted as-is.
  It's parsed and checked against a strict schema; malformed output
  triggers a retry, then a rule-engine-only fallback rather than
  crashing or returning garbage to the user.
- **Input limits**: subject and body length are capped server-side to
  bound cost and reduce abuse potential.

---

## 7. Deployment (frontend)

Any static host works since this is a Vite SPA. For example, with
[Vercel](https://vercel.com):
```bash
npm run build
# then deploy the dist/ folder, or connect the repo to Vercel directly
```
Set the same two `VITE_` environment variables in your host's project
settings. The Edge Function is already deployed to Supabase separately
(step 3.6) and needs no additional hosting.

---

## 8. Troubleshooting

- **"Missing Supabase environment variables"** on load → check `.env`
  exists and has both `VITE_` variables set, then restart `npm run dev`.
- **Analyzer says "You must be signed in"** → sign up/sign in first;
  scan history and analysis are per-user by design.
- **Results show "AI reasoning was unavailable"** → check
  `supabase functions logs analyze-email` for the underlying Gemini
  error (often an invalid/missing `GEMINI_API_KEY` secret).
- **Knowledge panel always empty** → you likely skipped step 3.7; the
  knowledge base needs embeddings before vector search returns matches.
