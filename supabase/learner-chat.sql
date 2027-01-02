-- THEOPHILUS BOATENG TECH LEARNING — private learner messaging
-- Run once in the connected Supabase project's SQL Editor.
-- Requires the site's existing Supabase Auth project.
create extension if not exists pgcrypto;

create table if not exists public.chat_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 32),
  is_discoverable boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references auth.users(id) on delete cascade,
  is_group boolean not null default false,
  is_public boolean not null default false,
  title text,
  direct_pair_key text unique,
  public_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chat_group_title check (not is_group or (title is not null and char_length(title) between 2 and 60))
);
-- Keep existing deployments compatible when this migration is applied after private chat.
alter table public.chat_conversations alter column created_by drop not null;
alter table public.chat_conversations add column if not exists is_public boolean not null default false;
alter table public.chat_conversations add column if not exists public_key text;
create unique index if not exists chat_conversations_public_key_uidx
  on public.chat_conversations(public_key) where public_key is not null;

create table if not exists public.chat_members (
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_read_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null default '' check (char_length(body) <= 4000),
  attachment_path text,
  attachment_kind text check (attachment_kind in ('image','audio','video') or attachment_kind is null),
  mime_type text,
  file_size bigint check (file_size is null or file_size between 1 and 26214400),
  created_at timestamptz not null default now(),
  constraint chat_message_has_content check (char_length(trim(body)) > 0 or attachment_path is not null),
  constraint chat_attachment_fields check (
    (attachment_path is null and attachment_kind is null and mime_type is null and file_size is null)
    or
    (attachment_path is not null and attachment_kind is not null and mime_type is not null and file_size is not null)
  )
);

create table if not exists public.chat_blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint chat_no_self_block check (blocker_id <> blocked_id)
);

create index if not exists chat_members_user_idx on public.chat_members(user_id, conversation_id);
create index if not exists chat_messages_conversation_created_idx on public.chat_messages(conversation_id, created_at desc);
create index if not exists chat_profiles_discoverable_name_idx on public.chat_profiles(is_discoverable, display_name);

create or replace function public.chat_is_member(p_conversation_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.chat_conversations c
    where c.id = p_conversation_id
      and (
        c.is_public = true
        or exists (
          select 1 from public.chat_members m
          where m.conversation_id = c.id
            and m.user_id = p_user_id
        )
      )
  );
$$;

create or replace function public.chat_is_blocked(p_user_a uuid, p_user_b uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from public.chat_blocks b
    where (b.blocker_id = p_user_a and b.blocked_id = p_user_b)
       or (b.blocker_id = p_user_b and b.blocked_id = p_user_a)
  );
$$;

revoke all on function public.chat_is_member(uuid, uuid) from public;
revoke all on function public.chat_is_blocked(uuid, uuid) from public;
grant execute on function public.chat_is_member(uuid, uuid) to authenticated;
grant execute on function public.chat_is_blocked(uuid, uuid) to authenticated;

create or replace function public.chat_can_message(p_conversation_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.chat_conversations c
    where c.id = p_conversation_id
      and public.chat_is_member(c.id, p_user_id)
      and (
        c.is_group = true
        or c.is_public = true
        or not exists (
          select 1
          from public.chat_members other_member
          join public.chat_blocks b
            on (b.blocker_id = p_user_id and b.blocked_id = other_member.user_id)
            or (b.blocker_id = other_member.user_id and b.blocked_id = p_user_id)
          where other_member.conversation_id = c.id
            and other_member.user_id <> p_user_id
        )
      )
  );
$$;

revoke all on function public.chat_can_message(uuid, uuid) from public;
grant execute on function public.chat_can_message(uuid, uuid) to authenticated;

create or replace function public.join_public_chat()
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_me uuid := auth.uid();
  v_conversation_id uuid;
begin
  if v_me is null then
    raise exception 'Sign in before joining the public learner chat.';
  end if;

  select id into v_conversation_id
  from public.chat_conversations
  where public_key = 'academy-public-lounge'
    and is_public = true
  limit 1;

  if v_conversation_id is null then
    raise exception 'The Public Learner Lounge has not been created. The site owner must apply the learner chat database setup.';
  end if;

  insert into public.chat_members(conversation_id, user_id)
  values (v_conversation_id, v_me)
  on conflict (conversation_id, user_id) do nothing;

  return v_conversation_id;
end;
$$;

revoke all on function public.join_public_chat() from public;
grant execute on function public.join_public_chat() to authenticated;

create or replace function public.create_group_chat(p_title text, p_member_ids uuid[])
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_me uuid := auth.uid();
  v_title text := trim(coalesce(p_title, ''));
  v_member_ids uuid[];
  v_conversation_id uuid;
  v_requested_count integer;
  v_valid_count integer;
begin
  if v_me is null then
    raise exception 'Sign in before creating a group.';
  end if;
  if char_length(v_title) < 2 or char_length(v_title) > 60 then
    raise exception 'Group name must be between 2 and 60 characters.';
  end if;

  select coalesce(array_agg(distinct requested.member_id), array[]::uuid[])
  into v_member_ids
  from unnest(coalesce(p_member_ids, array[]::uuid[])) as requested(member_id)
  where requested.member_id is not null and requested.member_id <> v_me;

  v_requested_count := cardinality(v_member_ids);
  if v_requested_count < 1 or v_requested_count > 49 then
    raise exception 'Choose between 1 and 49 other registered learners for your group.';
  end if;

  select count(*) into v_valid_count
  from public.chat_profiles p
  where p.user_id = any(v_member_ids)
    and p.is_discoverable = true
    and not public.chat_is_blocked(v_me, p.user_id);

  if v_valid_count <> v_requested_count then
    raise exception 'One or more selected learners are unavailable. Refresh the learner directory and try again.';
  end if;

  insert into public.chat_conversations(created_by, is_group, is_public, title)
  values (v_me, true, false, v_title)
  returning id into v_conversation_id;

  insert into public.chat_members(conversation_id, user_id)
  values (v_conversation_id, v_me);

  insert into public.chat_members(conversation_id, user_id)
  select v_conversation_id, unnest(v_member_ids);

  return v_conversation_id;
end;
$$;

revoke all on function public.create_group_chat(text, uuid[]) from public;
grant execute on function public.create_group_chat(text, uuid[]) to authenticated;

create or replace function public.start_direct_chat(p_target_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_me uuid := auth.uid();
  v_pair text;
  v_conversation_id uuid;
begin
  if v_me is null then
    raise exception 'You must sign in before starting a chat.';
  end if;
  if p_target_user_id is null or p_target_user_id = v_me then
    raise exception 'Choose another learner to start a chat.';
  end if;
  if not exists (
    select 1 from public.chat_profiles p
    where p.user_id = p_target_user_id and p.is_discoverable = true
  ) then
    raise exception 'This learner is not available in the learner directory.';
  end if;
  if public.chat_is_blocked(v_me, p_target_user_id) then
    raise exception 'This chat is unavailable.';
  end if;

  v_pair := least(v_me::text, p_target_user_id::text) || ':' || greatest(v_me::text, p_target_user_id::text);

  insert into public.chat_conversations(created_by, is_group, direct_pair_key)
  values (v_me, false, v_pair)
  on conflict (direct_pair_key) do nothing
  returning id into v_conversation_id;

  if v_conversation_id is null then
    select c.id into v_conversation_id
    from public.chat_conversations c
    where c.direct_pair_key = v_pair;
  end if;

  insert into public.chat_members(conversation_id, user_id)
  values (v_conversation_id, v_me), (v_conversation_id, p_target_user_id)
  on conflict do nothing;

  return v_conversation_id;
end;
$$;

revoke all on function public.start_direct_chat(uuid) from public;
grant execute on function public.start_direct_chat(uuid) to authenticated;

-- A single public room for all authenticated academy learners.
insert into public.chat_conversations(created_by, is_group, is_public, title, public_key)
values (null, true, true, 'Public Learner Lounge', 'academy-public-lounge')
on conflict (public_key) where public_key is not null do nothing;

create or replace function public.chat_touch_conversation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.chat_conversations
  set updated_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists chat_message_updates_conversation on public.chat_messages;
create trigger chat_message_updates_conversation
after insert on public.chat_messages
for each row execute function public.chat_touch_conversation();

alter table public.chat_profiles enable row level security;
alter table public.chat_conversations enable row level security;
alter table public.chat_members enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_blocks enable row level security;

revoke all on public.chat_profiles, public.chat_conversations, public.chat_members,
  public.chat_messages, public.chat_blocks from anon;

grant select, insert, update on public.chat_profiles to authenticated;
grant select on public.chat_conversations to authenticated;
grant select on public.chat_members to authenticated;
revoke update on public.chat_members from authenticated;
grant update (last_read_at) on public.chat_members to authenticated;
grant select, insert, update, delete on public.chat_messages to authenticated;
grant select, insert, delete on public.chat_blocks to authenticated;

drop policy if exists "Learners see discoverable chat profiles" on public.chat_profiles;
create policy "Learners see discoverable chat profiles"
on public.chat_profiles for select to authenticated
using (
  user_id = (select auth.uid())
  or (
    is_discoverable = true
    and not public.chat_is_blocked((select auth.uid()), user_id)
  )
);

drop policy if exists "Learners create their own chat profile" on public.chat_profiles;
create policy "Learners create their own chat profile"
on public.chat_profiles for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "Learners update their own chat profile" on public.chat_profiles;
create policy "Learners update their own chat profile"
on public.chat_profiles for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "Members read conversations" on public.chat_conversations;
create policy "Members read conversations"
on public.chat_conversations for select to authenticated
using (public.chat_is_member(id, (select auth.uid())));

drop policy if exists "Members read chat membership" on public.chat_members;
create policy "Members read chat membership"
on public.chat_members for select to authenticated
using (
  user_id = (select auth.uid())
  or public.chat_is_member(conversation_id, (select auth.uid()))
);

drop policy if exists "Learners update their own read receipt" on public.chat_members;
create policy "Learners update their own read receipt"
on public.chat_members for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "Members read messages" on public.chat_messages;
create policy "Members read messages"
on public.chat_messages for select to authenticated
using (public.chat_is_member(conversation_id, (select auth.uid())));

drop policy if exists "Members send messages as themselves" on public.chat_messages;
create policy "Members send messages as themselves"
on public.chat_messages for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and public.chat_can_message(conversation_id, (select auth.uid()))
);

drop policy if exists "Learners edit their own messages" on public.chat_messages;
create policy "Learners edit their own messages"
on public.chat_messages for update to authenticated
using (sender_id = (select auth.uid()) and public.chat_is_member(conversation_id, (select auth.uid())))
with check (sender_id = (select auth.uid()) and public.chat_is_member(conversation_id, (select auth.uid())));

drop policy if exists "Learners delete their own messages" on public.chat_messages;
create policy "Learners delete their own messages"
on public.chat_messages for delete to authenticated
using (sender_id = (select auth.uid()) and public.chat_is_member(conversation_id, (select auth.uid())));

drop policy if exists "Learners manage their own blocks" on public.chat_blocks;
create policy "Learners manage their own blocks"
on public.chat_blocks for select to authenticated
using (blocker_id = (select auth.uid()));

drop policy if exists "Learners block another account" on public.chat_blocks;
create policy "Learners block another account"
on public.chat_blocks for insert to authenticated
with check (blocker_id = (select auth.uid()) and blocked_id <> (select auth.uid()));

drop policy if exists "Learners unblock their own blocks" on public.chat_blocks;
create policy "Learners unblock their own blocks"
on public.chat_blocks for delete to authenticated
using (blocker_id = (select auth.uid()));

-- Private media bucket. Files are readable only by members of the matching chat.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'learner-chat-media',
  'learner-chat-media',
  false,
  26214400,
  array[
    'image/jpeg','image/png','image/webp','image/gif',
    'audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/aac',
    'video/mp4','video/webm','video/quicktime'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Chat members read shared media" on storage.objects;
create policy "Chat members read shared media"
on storage.objects for select to authenticated
using (
  bucket_id = 'learner-chat-media'
  and exists (
    select 1 from public.chat_members m
    where m.conversation_id::text = split_part(storage.objects.name, '/', 2)
      and m.user_id = (select auth.uid())
  )
);

drop policy if exists "Chat members upload their own media" on storage.objects;
create policy "Chat members upload their own media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'learner-chat-media'
  and split_part(storage.objects.name, '/', 1) = (select auth.uid())::text
  and exists (
    select 1 from public.chat_members m
    where m.conversation_id::text = split_part(storage.objects.name, '/', 2)
      and m.user_id = (select auth.uid())
  )
);

drop policy if exists "Learners delete their own uploaded chat media" on storage.objects;
create policy "Learners delete their own uploaded chat media"
on storage.objects for delete to authenticated
using (
  bucket_id = 'learner-chat-media'
  and split_part(storage.objects.name, '/', 1) = (select auth.uid())::text
);

-- Realtime is enabled for private, authenticated message delivery and new-chat notifications.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chat_messages'
  ) then
    execute 'alter publication supabase_realtime add table public.chat_messages';
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chat_members'
  ) then
    execute 'alter publication supabase_realtime add table public.chat_members';
  end if;
end $$;

-- Realtime presence uses a private channel; only signed-in users may join this academy presence topic.
drop policy if exists "Signed-in learners read academy presence" on realtime.messages;
create policy "Signed-in learners read academy presence"
on realtime.messages for select to authenticated
using (realtime.topic() = 'academy-online-learners');

drop policy if exists "Signed-in learners publish academy presence" on realtime.messages;
create policy "Signed-in learners publish academy presence"
on realtime.messages for insert to authenticated
with check (realtime.topic() = 'academy-online-learners');

-- NOTE: existing learner accounts create their chat profile the first time they open Learner Chat.
-- Emails, passwords, provider tokens and private media URLs are never exposed in the public directory.
