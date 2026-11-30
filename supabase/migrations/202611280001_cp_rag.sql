create extension if not exists vector with schema extensions;

create table if not exists public.cp_chunks (
  id text primary key,
  subject text not null,
  phase text not null check (phase in ('A', 'B', 'C', 'D', 'E', 'F')),
  grade smallint[] not null default '{}',
  code text not null default 'CP',
  content text not null,
  source_title text not null,
  source_url text not null check (source_url like 'https://kurikulum.kemdikbud.go.id/%' or source_url like 'https://kemendikdasmen.go.id/%'),
  embedding extensions.vector(1536) not null,
  updated_at timestamptz not null default now()
);

create index if not exists cp_chunks_embedding_idx
  on public.cp_chunks using hnsw (embedding extensions.vector_cosine_ops);
create index if not exists cp_chunks_subject_phase_idx on public.cp_chunks (subject, phase);

alter table public.cp_chunks enable row level security;
revoke all on public.cp_chunks from anon, authenticated;

create or replace function public.search_cp_chunks(
  query_embedding extensions.vector(1536),
  query_subject text,
  query_phase text default 'D',
  query_grade smallint default null,
  result_limit integer default 10
)
returns table (
  id text, subject text, phase text, code text, content text,
  source_title text, source_url text, similarity double precision
)
language sql stable security definer
set search_path = public, extensions
as $$
  select c.id, c.subject, c.phase, c.code, c.content,
         c.source_title, c.source_url,
         1 - (c.embedding <=> query_embedding) as similarity
  from public.cp_chunks c
  where lower(c.subject) = lower(query_subject)
    and c.phase = query_phase
    and (query_grade is null or cardinality(c.grade) = 0 or query_grade = any(c.grade))
  order by c.embedding <=> query_embedding
  limit greatest(1, least(result_limit, 20));
$$;

revoke all on function public.search_cp_chunks(extensions.vector, text, text, smallint, integer) from public, anon, authenticated;
grant execute on function public.search_cp_chunks(extensions.vector, text, text, smallint, integer) to service_role;
