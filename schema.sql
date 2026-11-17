-- MEETINGMIND AI - DATABASE MIGRATION SCHEMA (SUPABASE)
-- Copy and execute this script inside your Supabase SQL Editor to initialize the database tables,
-- vector extensions, and similarity search functions for RAG.

-- =========================================================================
-- 1. EXTENSIONS & PREREQUISITES
-- =========================================================================

-- Enable pgvector extension for AI semantic search embeddings
create extension if not exists vector;

-- =========================================================================
-- 2. CORE SYSTEM TABLES
-- =========================================================================

-- Table: users (Linked to Supabase Auth.users)
create table if not exists public.users (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  email text unique not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: meetings
create table if not exists public.meetings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users on delete cascade,
  title text not null,
  date date not null,
  audio_url text,
  transcript text not null,
  summary jsonb not null, -- Stores executiveSummary, keyTopics, decisionsMade, takeaways
  status text default 'COMPLETED' not null,
  duration integer default 0,
  participants jsonb default '[]'::jsonb,
  projects jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: action_items
create table if not exists public.action_items (
  id uuid default gen_random_uuid() primary key,
  meeting_id uuid references public.meetings on delete cascade not null,
  task text not null,
  assignee text not null,
  deadline date,
  priority text check (priority in ('Low', 'Medium', 'High')) not null,
  status text check (status in ('Pending', 'In Progress', 'Completed')) default 'Pending' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: decisions
create table if not exists public.decisions (
  id uuid default gen_random_uuid() primary key,
  meeting_id uuid references public.meetings on delete cascade not null,
  project_id text,
  decision text not null,
  decision_date date,
  previous_decision_id uuid references public.decisions(id) on delete set null,
  status text check (status in ('Active', 'Superseded', 'Obsolete')) default 'Active' not null,
  reason text,
  evidence text,
  people jsonb default '[]'::jsonb,
  evolution_type text check (evolution_type in ('SUPERSEDES', 'CHANGES', 'CONFIRMS', 'REVISES', null)),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =========================================================================
-- 3. KNOWLEDGE GRAPH RELATION TABLES
-- =========================================================================

-- Table: graph_nodes
create table if not exists public.graph_nodes (
  id text primary key, -- Custom node IDs (e.g. 'node-p-john', 'node-m-123')
  meeting_id uuid references public.meetings on delete cascade,
  type text check (type in ('Person', 'Meeting', 'Project', 'Task', 'Decision')) not null,
  label text not null,
  details jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: graph_edges
create table if not exists public.graph_edges (
  id text primary key, -- Custom edge IDs (e.g. 'edge-p-john-m-123')
  source text references public.graph_nodes(id) on delete cascade not null,
  target text references public.graph_nodes(id) on delete cascade not null,
  label text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =========================================================================
-- 4. RAG VECTOR STORAGE & SEARCH FUNCTIONS
-- =========================================================================

-- Table: embeddings (Gemini 1.5 embedding vectors are 1536-dimensional)
create table if not exists public.embeddings (
  id uuid default gen_random_uuid() primary key,
  meeting_id uuid references public.meetings on delete cascade not null,
  content text not null,
  embedding vector(1536)
);

-- Create HNSW Index for fast similarity search
create index if not exists embeddings_hnsw_idx on public.embeddings using hnsw (embedding vector_cosine_ops);

-- pgvector similarity search RPC function
-- This joins meetings and filters strictly by meetings.user_id = auth.uid() to prevent cross-tenant RAG leakage.
create or replace function match_meeting_chunks (
  query_embedding vector(1536),
  match_threshold float,
  match_count int
)
returns table (
  id uuid,
  meeting_id uuid,
  content text,
  similarity float
)
language sql stable
as $$
  select
    embeddings.id,
    embeddings.meeting_id,
    embeddings.content,
    1 - (embeddings.embedding <=> query_embedding) as similarity
  from embeddings
  join meetings on meetings.id = embeddings.meeting_id
  where meetings.user_id = auth.uid()
    and 1 - (embeddings.embedding <=> query_embedding) > match_threshold
  order by embeddings.embedding <=> query_embedding
  limit match_count;
$$;

-- =========================================================================
-- 5. NEW FEATURE TABLES & EXTENSIONS
-- =========================================================================

-- Table: conflicts
create table if not exists public.conflicts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade,
  type text check (type in ('Responsibility Conflict', 'Deadline Conflict', 'Project Decision Conflict', 'Launch Date Conflict', 'Requirement Conflict', 'Prior Commitment Conflict', 'Project Status Conflict')) not null,
  title text not null,
  description text not null,
  previous_value text,
  current_value text,
  previous_statement text,
  current_statement text,
  evidence jsonb default '[]'::jsonb,
  previous_meeting_id uuid references public.meetings(id) on delete cascade,
  current_meeting_id uuid references public.meetings(id) on delete cascade,
  severity text check (severity in ('Low', 'Medium', 'High')) not null,
  status text check (status in ('Still Open', 'Ignored', 'Resolved')) default 'Still Open' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: calendar_events
create table if not exists public.calendar_events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade,
  google_event_id text unique not null,
  meeting_id uuid references public.meetings(id) on delete set null,
  title text not null,
  start_time timestamp with time zone not null,
  end_time timestamp with time zone not null,
  attendees jsonb, -- Array of attendees details (name, email)
  status text check (status in ('Processed', 'Pending')) default 'Pending' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: followups
create table if not exists public.followups (
  id uuid default gen_random_uuid() primary key,
  meeting_id uuid references public.meetings(id) on delete cascade not null,
  subject text not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: audit_logs
create table if not exists public.audit_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade,
  action text not null,
  resource_type text,
  resource_id text,
  timestamp timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Schema Migration Alter statements (in case tables were already created)
alter table public.meetings add column if not exists status text default 'COMPLETED';
alter table public.meetings add column if not exists duration integer default 0;
alter table public.meetings add column if not exists participants jsonb default '[]'::jsonb;
alter table public.meetings add column if not exists projects jsonb default '[]'::jsonb;
alter table public.decisions add column if not exists project_id text;
alter table public.decisions add column if not exists decision_date date;
alter table public.decisions add column if not exists previous_decision_id uuid references public.decisions(id) on delete set null;
alter table public.decisions add column if not exists status text default 'Active';
alter table public.decisions add column if not exists reason text;
alter table public.decisions add column if not exists evidence text;
alter table public.decisions add column if not exists people jsonb default '[]'::jsonb;
alter table public.decisions add column if not exists evolution_type text;
alter table public.conflicts add column if not exists user_id uuid references public.users(id) on delete cascade;
alter table public.conflicts add column if not exists previous_statement text;
alter table public.conflicts add column if not exists current_statement text;
alter table public.conflicts add column if not exists evidence jsonb default '[]'::jsonb;
alter table public.calendar_events add column if not exists user_id uuid references public.users(id) on delete cascade;

-- =========================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================
-- Enable RLS for data protection
alter table public.users enable row level security;
alter table public.meetings enable row level security;
alter table public.action_items enable row level security;
alter table public.decisions enable row level security;
alter table public.graph_nodes enable row level security;
alter table public.graph_edges enable row level security;
alter table public.embeddings enable row level security;
alter table public.conflicts enable row level security;
alter table public.calendar_events enable row level security;
alter table public.followups enable row level security;
alter table public.audit_logs enable row level security;

-- Drop old policies to prevent collision
drop policy if exists "Users can view all public data in workspace" on public.meetings;
drop policy if exists "Users can insert their own meetings" on public.meetings;
drop policy if exists "Allow all authenticated users access to tasks" on public.action_items;
drop policy if exists "Allow all authenticated users access to decisions" on public.decisions;
drop policy if exists "Allow all authenticated users access to graph nodes" on public.graph_nodes;
drop policy if exists "Allow all authenticated users access to graph edges" on public.graph_edges;
drop policy if exists "Allow all authenticated users access to conflicts" on public.conflicts;
drop policy if exists "Allow all authenticated users access to calendar events" on public.calendar_events;
drop policy if exists "Allow all authenticated users access to followups" on public.followups;

-- Define clean, strict, secure multi-tenant RLS policies
-- 6.1 Users Table
create policy "Allow select for own profile" on public.users for select using (auth.uid() = id);
create policy "Allow insert for own profile" on public.users for insert with check (auth.uid() = id);
create policy "Allow update for own profile" on public.users for update using (auth.uid() = id);
create policy "Users can delete their own profile" on public.users for delete using (auth.uid() = id);

-- 6.2 Meetings Table
create policy "Users can view their own meetings" on public.meetings for select to authenticated using (auth.uid() = user_id);
create policy "Users can insert their own meetings" on public.meetings for insert to authenticated with check (auth.uid() = user_id);
create policy "Users can update their own meetings" on public.meetings for update to authenticated using (auth.uid() = user_id);
create policy "Users can delete their own meetings" on public.meetings for delete to authenticated using (auth.uid() = user_id);

-- 6.3 Action Items Table
create policy "Allow user access to their own action items"
  on public.action_items for all
  to authenticated
  using (exists (select 1 from public.meetings where meetings.id = meeting_id and meetings.user_id = auth.uid()));

-- 6.4 Decisions Table
create policy "Allow user access to their own decisions"
  on public.decisions for all
  to authenticated
  using (exists (select 1 from public.meetings where meetings.id = meeting_id and meetings.user_id = auth.uid()));

-- 6.5 Graph Nodes Table
create policy "Allow user access to their own graph nodes"
  on public.graph_nodes for all
  to authenticated
  using (exists (select 1 from public.meetings where meetings.id = meeting_id and meetings.user_id = auth.uid()));

-- 6.6 Graph Edges Table
create policy "Allow user access to their own graph edges"
  on public.graph_edges for all
  to authenticated
  using (
    exists (
      select 1 from public.graph_nodes
      join public.meetings on meetings.id = graph_nodes.meeting_id
      where graph_nodes.id = source
        and meetings.user_id = auth.uid()
    )
  );

-- 6.7 Embeddings Table
create policy "Allow user access to their own embeddings"
  on public.embeddings for all
  to authenticated
  using (exists (select 1 from public.meetings where meetings.id = meeting_id and meetings.user_id = auth.uid()));

-- 6.8 Conflicts Table
create policy "Allow user access to their own conflicts"
  on public.conflicts for all
  to authenticated
  using (auth.uid() = user_id);

-- 6.9 Calendar Events Table
create policy "Allow user access to their own calendar events"
  on public.calendar_events for all
  to authenticated
  using (auth.uid() = user_id);

-- 6.10 Followups Table
create policy "Allow user access to their own followups"
  on public.followups for all
  to authenticated
  using (exists (select 1 from public.meetings where meetings.id = meeting_id and meetings.user_id = auth.uid()));

-- 6.11 Audit Logs Table
create policy "Users can view their own audit logs"
  on public.audit_logs for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own audit logs"
  on public.audit_logs for insert
  to authenticated
  with check (auth.uid() = user_id or user_id is null);
