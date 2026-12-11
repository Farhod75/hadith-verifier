-- P479: parts of a Telegram album (one update per photo, same media_group_id).
-- Run once in the Supabase SQL editor. Safe to re-run.
create table if not exists public.tg_album_parts (
  media_group_id text        not null,
  chat_id        bigint      not null,
  message_id     bigint      not null,
  file_id        text        not null,
  caption        text,
  created_at     timestamptz not null default now(),
  primary key (media_group_id, chat_id, message_id)
);
create index if not exists tg_album_parts_created_at on public.tg_album_parts (created_at);
-- service role only: RLS on, no policies, so the anon key reads and writes nothing
alter table public.tg_album_parts enable row level security;