-- 0003_match_knowledge_function.sql
-- RPC used by the Edge Function to retrieve the top-N most similar
-- knowledge documents for a given query embedding (cosine similarity).

create or replace function public.match_knowledge_documents(
  query_embedding vector(768),
  match_count int default 4,
  match_threshold float default 0.5
)
returns table (
  id uuid,
  title text,
  category text,
  content text,
  similarity float
)
language sql
stable
as $$
  select
    kd.id,
    kd.title,
    kd.category,
    kd.content,
    1 - (kd.embedding <=> query_embedding) as similarity
  from public.knowledge_documents kd
  where kd.embedding is not null
    and 1 - (kd.embedding <=> query_embedding) > match_threshold
  order by kd.embedding <=> query_embedding
  limit match_count;
$$;

-- Allow authenticated clients (via the Edge Function's user context) to call this.
grant execute on function public.match_knowledge_documents(vector, int, float) to authenticated;
