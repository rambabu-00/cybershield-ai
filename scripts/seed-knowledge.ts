/**
 * scripts/seed-knowledge.ts
 *
 * One-time admin script: backfills `embedding` for every row in
 * knowledge_documents that doesn't have one yet, using Gemini's
 * gemini-embedding-001 model.
 *
 * Requires the SERVICE ROLE key (not the anon key) because it writes
 * to a table with no client insert/update policy. Run locally only,
 * never ship this script's key to the browser.
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... GEMINI_API_KEY=... \
 *     npx tsx scripts/seed-knowledge.ts
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !GEMINI_API_KEY) {
  console.error(
    "Missing required env vars: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GEMINI_API_KEY"
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

async function embed(text: string): Promise<number[]> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "models/gemini-embedding-001",
        content: {
          parts: [{ text }],
        },
        outputDimensionality: 768,
      }),
    }
  );

  if (!res.ok) {
    throw new Error(
      `Embedding request failed: ${res.status} ${await res.text()}`
    );
  }

  const data = await res.json();

  return data.embedding.values as number[];
}

async function main() {
  const { data: rows, error } = await supabase
    .from("knowledge_documents")
    .select("id, title, content")
    .is("embedding", null);

  if (error) throw error;

  if (!rows || rows.length === 0) {
    console.log(
      "Nothing to embed - all knowledge_documents rows already have embeddings."
    );
    return;
  }

  console.log(`Embedding ${rows.length} knowledge documents...`);

  for (const row of rows) {
    const vector = await embed(`${row.title}\n\n${row.content}`);

    const { error: updateError } = await supabase
      .from("knowledge_documents")
      .update({ embedding: vector })
      .eq("id", row.id);

    if (updateError) {
      console.error(
        `Failed to update row ${row.id}:`,
        updateError.message
      );
      continue;
    }

    console.log(`  ✓ ${row.title}`);
  }

  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
