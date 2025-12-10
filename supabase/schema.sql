-- Refactored Chatrist Automation Platform schema for public schema
-- Requires pgcrypto for gen_random_uuid()

-- Extensions
create extension if not exists "pgcrypto";

-- ENUM types (idempotent)
do $$
begin
  if not exists (select 1 from pg_type where typname = 'workspace_role') then
    create type workspace_role as enum ('admin','member');
  end if;
  if not exists (select 1 from pg_type where typname = 'integration_platform') then
    create type integration_platform as enum ('instagram','facebook');
  end if;
  if not exists (select 1 from pg_type where typname = 'integration_status') then
    create type integration_status as enum ('connected','disconnected','error');
  end if;
  if not exists (select 1 from pg_type where typname = 'flow_status') then
    create type flow_status as enum ('active','paused');
  end if;
  if not exists (select 1 from pg_type where typname = 'trigger_type') then
    create type trigger_type as enum ('comment_keyword','dm_keyword');
  end if;
  if not exists (select 1 from pg_type where typname = 'match_type') then
    create type match_type as enum ('exact','contains');
  end if;
  if not exists (select 1 from pg_type where typname = 'action_type') then
    create type action_type as enum ('send_dm','reply_comment','save_contact','notify_admin');
  end if;
  if not exists (select 1 from pg_type where typname = 'message_direction') then
    create type message_direction as enum ('inbound','outbound');
  end if;
  if not exists (select 1 from pg_type where typname = 'automation_run_status') then
    create type automation_run_status as enum ('pending','success','failed');
  end if;
end
$$;

-- Minimal grants for migrations: allow a migrations user (postgres or your CI user) to read auth.users.
-- Replace 'postgres' with your CI user if different.
grant usage on schema auth to postgres;
grant select on table auth.users to postgres;

-- Core tables (clean order: workspaces -> members -> workspace-scoped resources)
create table if not exists workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null,
  slug text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists workspace_members (
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role workspace_role not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index if not exists idx_workspace_members_user on workspace_members(user_id);
create index if not exists idx_workspace_members_workspace on workspace_members(workspace_id);

create table if not exists integrations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  platform integration_platform not null,
  handle text,
  status integration_status not null default 'connected',
  meta_account_id text,
  page_id text,
  access_token text,
  refresh_token text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists integrations_workspace_platform_idx on integrations (workspace_id, platform);

create table if not exists flows (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null,
  description text,
  status flow_status not null default 'active',
  target_platforms integration_platform[] not null default array['instagram']::integration_platform[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- case-insensitive unique per workspace
create unique index if not exists flows_workspace_name_idx on flows (workspace_id, lower(name));

create table if not exists triggers (
  id uuid primary key default gen_random_uuid(),
  flow_id uuid not null references flows(id) on delete cascade,
  type trigger_type not null,
  match_type match_type not null default 'exact',
  keywords text[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb
);
create index if not exists triggers_flow_idx on triggers (flow_id);

create table if not exists actions (
  id uuid primary key default gen_random_uuid(),
  flow_id uuid not null references flows(id) on delete cascade,
  type action_type not null,
  template text,
  config jsonb not null default '{}'::jsonb,
  position int not null default 1
);
create index if not exists actions_flow_idx on actions (flow_id);

create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  platform integration_platform not null,
  handle text,
  display_name text,
  email text,
  tags text[] not null default '{}',
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index if not exists contacts_workspace_platform_idx on contacts (workspace_id, platform);
-- index for case-insensitive handle lookups per workspace
create index if not exists contacts_handle_idx on contacts (workspace_id, lower(handle));

create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  contact_id uuid not null references contacts(id) on delete cascade,
  platform integration_platform not null,
  last_message text,
  last_message_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists conversations_workspace_idx on conversations (workspace_id, platform);
create index if not exists conversations_contact_idx on conversations (contact_id);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  flow_id uuid references flows(id) on delete set null,
  trigger_id uuid references triggers(id) on delete set null,
  direction message_direction not null,
  body text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
-- index to fetch recent messages per conversation efficiently
create index if not exists messages_conversation_idx on messages (conversation_id, created_at desc);

create table if not exists automation_runs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  flow_id uuid not null references flows(id) on delete cascade,
  trigger_id uuid references triggers(id) on delete set null,
  status automation_run_status not null default 'pending',
  trigger_payload jsonb not null default '{}'::jsonb,
  action_result jsonb not null default '{}'::jsonb,
  executed_at timestamptz not null default now()
);
create index if not exists automation_runs_flow_idx on automation_runs (flow_id, executed_at desc);

-- Optional helper for OAuth state tracking
create table if not exists oauth_states (
  state text primary key,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  platform integration_platform not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '15 minutes')
);

-- Enable RLS for workspace-scoped tables
alter table workspaces enable row level security;
alter table workspace_members enable row level security;
alter table integrations enable row level security;
alter table flows enable row level security;
alter table triggers enable row level security;
alter table actions enable row level security;
alter table contacts enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table automation_runs enable row level security;
alter table oauth_states enable row level security;

-- Helper function returning workspace_ids for current user.
-- Keep it small and deterministic to aid planner and security.
create or replace function public.workspace_ids_for_user()
returns setof uuid
language sql stable security definer
set search_path = public
as $$
  select workspace_id from public.workspace_members where user_id = auth.uid();
$$;

-- Revoke execution from public/anon to be safe; grant only to authenticated role if desired.
revoke execute on function public.workspace_ids_for_user() from public;
grant execute on function public.workspace_ids_for_user() to authenticated;

-- Policies
create policy "workspaces: members can view" on workspaces
  for select using (id = any (select * from public.workspace_ids_for_user()));

create policy "workspaces: owners can manage" on workspaces
  for all using (id = any (select * from public.workspace_ids_for_user()))
  with check (id = any (select * from public.workspace_ids_for_user()));

create policy "workspace_members: member operations" on workspace_members
  for all using (workspace_id = any (select * from public.workspace_ids_for_user()))
  with check (workspace_id = any (select * from public.workspace_ids_for_user()));

-- Resource policies: use workspace_id directly where available for simpler checks
create policy "integrations: access by workspace" on integrations
  for all using (workspace_id = any (select * from public.workspace_ids_for_user()))
  with check (workspace_id = any (select * from public.workspace_ids_for_user()));

create policy "flows: access by workspace" on flows
  for all using (workspace_id = any (select * from public.workspace_ids_for_user()))
  with check (workspace_id = any (select * from public.workspace_ids_for_user()));

create policy "contacts: access by workspace" on contacts
  for all using (workspace_id = any (select * from public.workspace_ids_for_user()))
  with check (workspace_id = any (select * from public.workspace_ids_for_user()));

create policy "conversations: access by workspace" on conversations
  for all using (workspace_id = any (select * from public.workspace_ids_for_user()))
  with check (workspace_id = any (select * from public.workspace_ids_for_user()));

create policy "messages: access by workspace" on messages
  for all using (workspace_id = any (select * from public.workspace_ids_for_user()))
  with check (workspace_id = any (select * from public.workspace_ids_for_user()));

create policy "automation_runs: access by workspace" on automation_runs
  for all using (workspace_id = any (select * from public.workspace_ids_for_user()))
  with check (workspace_id = any (select * from public.workspace_ids_for_user()));

-- For triggers and actions (scoped indirectly via flows) use flow -> workspace checks
create policy "triggers: access via flow workspace" on triggers
  for all using (flow_id in (select id from flows where workspace_id = any (select * from public.workspace_ids_for_user())))
  with check (flow_id in (select id from flows where workspace_id = any (select * from public.workspace_ids_for_user())));

create policy "actions: access via flow workspace" on actions
  for all using (flow_id in (select id from flows where workspace_id = any (select * from public.workspace_ids_for_user())))
  with check (flow_id in (select id from flows where workspace_id = any (select * from public.workspace_ids_for_user())));

-- Cleanup / notes:
-- - Consider adding an updated_at trigger to keep updated_at accurate.
-- - Revoke unnecessary grants to public or anon; only grant what your app requires.
-- - Add indexes for any additional query patterns (e.g., messages(created_at) if used heavily).