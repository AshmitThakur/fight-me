-- Deletes EVERYTHING this project has in the database, all maps included. Then run 001_init.sql and 002_functions.sql again.
-- Only for a database that has an older version of these files. It can't be undone.
do $$ declare f text; begin
  for f in select oid::regprocedure from pg_proc where pronamespace = 'public'::regnamespace
    and proname in ('begin_map', 'fail_map', 'just_failed', 'finish_map', 'load_map', 'similar_map', 'nearest_topic', 'count_visit', 'schema_version') loop
    execute 'drop function ' || f;
  end loop;
end $$;
drop table if exists public.usage, public.runs, public.map_posts, public.arguments, public.posts, public.maps, public.topics cascade;
