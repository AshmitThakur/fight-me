-- Saving a map touches five tables. In one function it is one transaction: a map is saved whole or not at all.

alter table public.topics add column search text not null default '';
alter table public.maps add column heavy boolean not null default false;
alter table public.map_posts add column place smallint not null default 0; -- the order, because the first post of an argument is the one we quote
alter table public.map_posts drop column flags;
alter table public.map_posts add column trick jsonb;                       -- {kind, why}

-- Starts a map. Gives back its id, or null if somebody else is making the same one right now.
create function public.begin_map(p_slug text, p_claim text, p_search text, p_heavy boolean) returns uuid
language plpgsql set search_path = public as $$
declare v_topic uuid; v_map uuid;
begin
  insert into topics (slug, claim, search) values (p_slug, p_claim, p_search)
  on conflict (slug) do update set claim = excluded.claim, search = excluded.search
  returning id into v_topic;
  -- A server that crashed leaves its map "running" forever. After three minutes it is given up.
  update maps set status = 'failed' where topic_id = v_topic and status = 'running' and claimed_at < now() - interval '3 minutes';
  insert into maps (topic_id, status, claimed_at, heavy) values (v_topic, 'running', now(), p_heavy)
  on conflict (topic_id) where status in ('queued', 'running') do nothing
  returning id into v_map;
  return v_map;
end $$;

-- The map didn't work out. If the visitor only left, nothing is wrong with it, so nothing is remembered.
create function public.fail_map(p_map uuid, p_left boolean) returns void
language sql set search_path = public as $$
  delete from maps where id = p_map and status = 'running' and p_left;
  update maps set status = 'failed' where id = p_map and status = 'running';
$$;

-- Did this map really fail just now? Then the people who waited for it shouldn't all try it again.
create function public.just_failed(p_slug text) returns boolean
language sql stable set search_path = public as $$
  select exists (select 1 from maps join topics on topics.id = maps.topic_id where slug = p_slug and status = 'failed' and claimed_at > now() - interval '5 minutes');
$$;

-- Saves a finished map, and removes older maps of the topic and posts that no map uses any more.
create function public.finish_map(p_map uuid, p_data jsonb, p_calls jsonb) returns boolean
language plpgsql set search_path = public as $$
declare v_topic uuid; v_args uuid[];
begin
  -- Two maps can share posts. Saving both at once could make each wait for the other forever, so saves take turns.
  -- One takes a few milliseconds, and the lock goes away by itself at the end.
  perform pg_advisory_xact_lock(hashtext('finish_map'));
  update maps set status = 'done', middle = p_data->'middle', notes = p_data->'notes', created_at = now(), expires_at = now() + interval '7 days'
  where id = p_map and status = 'running' returning topic_id into v_topic;
  if v_topic is null then return false; end if; -- it took too long and was given up

  insert into posts (id, source, url, body, posted_at)
  select p->>'id', p->>'source', p->>'url', p->>'text', (p->>'postedAt')::timestamptz from jsonb_array_elements(p_data->'posts') p
  on conflict (id) do update set body = excluded.body, fetched_at = now();

  with given as (
    select a.value as arg, a.ordinality as n, row_number() over (partition by a.value->>'side' order by a.ordinality) as rank, gen_random_uuid() as id
    from jsonb_array_elements(p_data->'args') with ordinality a
  ), saved as (
    insert into arguments (id, map_id, stance, rank, title, summary) select id, p_map, arg->>'side', rank, arg->>'title', arg->>'summary' from given
  )
  select array_agg(id order by n) into v_args from given;

  insert into map_posts (map_id, post_id, stance, quote, trick, argument_id, place)
  select p_map, p.value->>'id', p.value->>'stance', p.value->>'quote', nullif(p.value->'trick', 'null'::jsonb), v_args[(p.value->>'argument')::int + 1], p.ordinality
  from jsonb_array_elements(p_data->'posts') with ordinality p;

  insert into runs (map_id, step, model, attempts, latency_ms, errors)
  select p_map, c->>'step', c->>'model', (c->>'attempts')::int, (c->>'ms')::int, c->'errors' from jsonb_array_elements(p_calls) c;

  delete from maps where topic_id = v_topic and id <> p_map;
  delete from posts where not exists (select 1 from map_posts where post_id = posts.id);
  return true;
end $$;

-- A finished map, in the same shape as finish_map took it.
create function public.load_map(p_slug text, p_fresh boolean) returns jsonb
language sql stable set search_path = public as $$
  with m as (
    select maps.*, topics.slug, topics.claim, topics.search from maps join topics on topics.id = maps.topic_id
    where topics.slug = p_slug and status = 'done' and (not p_fresh or expires_at > now())
    order by maps.created_at desc limit 1
  ), a as (
    select arguments.*, row_number() over (order by stance desc, rank) - 1 as n from arguments where map_id = (select id from m)
  )
  select jsonb_build_object(
    'slug', slug, 'claim', claim, 'search', search, 'heavy', heavy, 'middle', middle, 'notes', notes, 'madeAt', created_at,
    'args', coalesce((select jsonb_agg(jsonb_build_object('side', stance, 'title', title, 'summary', summary) order by n) from a), '[]'),
    'posts', coalesce((
      select jsonb_agg(jsonb_build_object('id', p.id, 'source', p.source, 'url', p.url, 'text', p.body, 'postedAt', p.posted_at,
        'stance', mp.stance, 'quote', mp.quote, 'trick', mp.trick, 'argument', a.n) order by mp.place)
      from map_posts mp join posts p on p.id = mp.post_id left join a on a.id = mp.argument_id where mp.map_id = m.id), '[]'))
  from m;
$$;

-- The closest other topic that has a map. Only used as a suggestion: "ban phones" and "allow phones" are close too.
-- It also saves the numbers of this topic, so the next search can find it.
create function public.similar_map(p_embedding text, p_slug text, p_min float) returns table (slug text, claim text)
language sql set search_path = public, extensions as $$
  update topics set embedding = p_embedding::vector where topics.slug = p_slug;
  select t.slug, t.claim from topics t
  where t.slug <> p_slug and t.embedding is not null and 1 - (t.embedding <=> p_embedding::vector) >= p_min
    and exists (select 1 from maps where topic_id = t.id and status = 'done')
  order by t.embedding <=> p_embedding::vector limit 1;
$$;
drop function public.nearest_topic;

-- Counts one more request today and gives back the total. Old days are removed.
-- "Today" is the day in California, because that is when Google's free plan starts again (see src/lib/quota.ts).
create function public.count_visit(p_visitor text) returns int
language plpgsql set search_path = public as $$
declare v_count int; v_day date := (now() at time zone 'America/Los_Angeles')::date;
begin
  delete from usage where day < v_day;
  insert into usage (day, visitor) values (v_day, p_visitor)
  on conflict (day, visitor) do update set count = usage.count + 1 returning count into v_count;
  return v_count;
end $$;

-- Lets "npm run doctor" see that the database and the code belong together. Count up when these files change.
create function public.schema_version() returns int language sql immutable as $$ select 2 $$;

-- New functions are open to everybody by default. These are only for our server.
do $$ declare f text; begin
  foreach f in array array['begin_map(text, text, text, boolean)', 'fail_map(uuid, boolean)', 'just_failed(text)', 'finish_map(uuid, jsonb, jsonb)', 'load_map(text, boolean)', 'similar_map(text, text, float)', 'count_visit(text)', 'schema_version()'] loop
    execute format('revoke execute on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;
