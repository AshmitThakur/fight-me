create extension if not exists vector with schema extensions;

-- One debatable claim, however people phrase the topic. "nuclear energy" and "nuclear power" share a row.
create table public.topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  claim text not null,                       -- "Countries should build more nuclear power"
  embedding extensions.vector(768),
  created_at timestamptz not null default now()
);

-- One run of the pipeline for a topic.
create table public.maps (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics (id) on delete cascade,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  claimed_at timestamptz,                    -- set by the one server that runs it
  middle jsonb not null default '[]',        -- points both sides accept, with post ids
  notes jsonb not null default '[]',         -- "Bluesky was unavailable"
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
create index maps_topic_created on public.maps (topic_id, created_at desc);
-- Only one live run per topic, so ten visitors can't start ten runs.
create unique index maps_one_live on public.maps (topic_id) where status in ('queued', 'running');

-- A public post. There is no author column on purpose.
create table public.posts (
  id text primary key,                       -- "hn:46448807", "lemmy:2954369" or "bsky:<did>/<rkey>"
  source text not null check (source in ('hn', 'bluesky', 'lemmy')),
  url text not null,
  body text not null check (length(body) <= 1200),
  posted_at timestamptz not null,
  embedding extensions.vector(768),
  fetched_at timestamptz not null default now()
);

-- Posts in one stance that make the same argument.
create table public.arguments (
  id uuid primary key default gen_random_uuid(),
  map_id uuid not null references public.maps (id) on delete cascade,
  stance text not null check (stance in ('for', 'against', 'mixed')),
  rank smallint not null,                    -- 1 = strongest in its stance
  title text not null,
  summary text not null,
  unique (map_id, stance, rank),
  unique (id, map_id)
);

-- How one post was read in one map.
create table public.map_posts (
  map_id uuid not null references public.maps (id) on delete cascade,
  post_id text not null references public.posts (id) on delete cascade,
  stance text not null check (stance in ('for', 'against', 'mixed', 'none')),
  argument_id uuid,
  quote text,                                -- exact words, checked against posts.body
  flags jsonb not null default '[]',         -- [{kind, quote, why}]
  primary key (map_id, post_id),
  foreign key (argument_id, map_id) references public.arguments (id, map_id) on delete set null (argument_id)
);
create index map_posts_post on public.map_posts (post_id);

-- Which model answered each step, and how long it took.
create table public.runs (
  id bigint generated always as identity primary key,
  map_id uuid references public.maps (id) on delete cascade,
  step text not null,
  model text not null,
  attempts int not null,
  latency_ms int not null,
  errors jsonb not null default '[]',
  created_at timestamptz not null default now()
);

-- Counts requests, not people: visitor is a hash whose key changes every day.
create table public.usage (
  day date not null default current_date,
  visitor text not null,
  count int not null default 1,
  primary key (day, visitor)
);

-- Opinion by year, from Hacker News only, so a change can't come from a new source joining.
create view public.stance_by_year with (security_invoker = true) as
select mp.map_id, extract(year from p.posted_at)::int as year, mp.stance, count(*)::int as posts
from public.map_posts mp join public.posts p on p.id = mp.post_id
where p.source = 'hn' and mp.stance <> 'none'
group by 1, 2, 3;

-- The closest existing topic, so a reworded search reuses a map.
create function public.nearest_topic(query extensions.vector(768), min_similarity float)
returns table (id uuid, slug text, claim text, similarity float)
language sql stable set search_path = public, extensions as $$
  select t.id, t.slug, t.claim, 1 - (t.embedding <=> query)
  from public.topics t
  where t.embedding is not null and 1 - (t.embedding <=> query) >= min_similarity
  order by t.embedding <=> query limit 1;
$$;

-- Visitors can read maps. Only the server, with the secret key, can write.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.topics, public.maps, public.posts, public.arguments, public.map_posts, public.stance_by_year to anon, authenticated;
grant all on all tables in schema public to service_role;
revoke execute on function public.nearest_topic from public, anon, authenticated;
grant execute on function public.nearest_topic to service_role;

do $$ declare t text; begin
  foreach t in array array['topics','maps','posts','arguments','map_posts','runs','usage'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
  foreach t in array array['topics','maps','posts','arguments','map_posts'] loop
    execute format('create policy "anyone can read" on public.%I for select to anon, authenticated using (true)', t);
  end loop;
end $$;
