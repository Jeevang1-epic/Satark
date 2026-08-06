-- Satark Multimodal Fraud Evidence Intelligence OS
-- Migration: 20260806000000_live_cases_schema.sql
-- Description: Creates cases, evidence_items, and analyses tables with strict RLS and Storage policies.

-- ==============================================================================
-- 1. Cases Table
-- ==============================================================================
create table if not exists public.cases (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  title text not null,
  mode text not null default 'live' check (mode in ('demo', 'live')),
  status text not null default 'draft' check (status in ('draft', 'ready', 'analyzing', 'completed', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for owner lookup
create index if not exists idx_cases_owner_id on public.cases(owner_id);
create index if not exists idx_cases_created_at on public.cases(created_at desc);

-- ==============================================================================
-- 2. Evidence Items Table
-- ==============================================================================
create table if not exists public.evidence_items (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  owner_id uuid not null,
  modality text not null check (modality in ('image', 'audio', 'pdf', 'text', 'qr')),
  original_name text,
  mime_type text not null,
  byte_size bigint not null check (byte_size > 0),
  storage_path text,
  sha256 text not null,
  client_qr_payload text,
  created_at timestamptz not null default now()
);

-- Indexes for evidence lookup
create index if not exists idx_evidence_case_id on public.evidence_items(case_id);
create index if not exists idx_evidence_owner_id on public.evidence_items(owner_id);
create index if not exists idx_evidence_sha256 on public.evidence_items(sha256);

-- ==============================================================================
-- 3. Analyses Table
-- ==============================================================================
create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  owner_id uuid not null,
  status text not null check (status in ('completed', 'failed')),
  model text,
  findings jsonb not null default '[]'::jsonb,
  contradictions jsonb not null default '[]'::jsonb,
  unknowns jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Indexes for analyses lookup
create index if not exists idx_analyses_case_id on public.analyses(case_id);
create index if not exists idx_analyses_owner_id on public.analyses(owner_id);

-- ==============================================================================
-- 4. Enable Row Level Security (RLS)
-- ==============================================================================
alter table public.cases enable row level security;
alter table public.evidence_items enable row level security;
alter table public.analyses enable row level security;

-- Cases RLS Policies
create policy "Users can view own cases"
  on public.cases for select
  using (auth.uid() = owner_id);

create policy "Users can insert own cases"
  on public.cases for insert
  with check (auth.uid() = owner_id);

create policy "Users can update own cases"
  on public.cases for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Users can delete own cases"
  on public.cases for delete
  using (auth.uid() = owner_id);

-- Evidence Items RLS Policies
create policy "Users can view own evidence items"
  on public.evidence_items for select
  using (auth.uid() = owner_id);

create policy "Users can insert own evidence items"
  on public.evidence_items for insert
  with check (auth.uid() = owner_id);

create policy "Users can update own evidence items"
  on public.evidence_items for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Users can delete own evidence items"
  on public.evidence_items for delete
  using (auth.uid() = owner_id);

-- Analyses RLS Policies
create policy "Users can view own analyses"
  on public.analyses for select
  using (auth.uid() = owner_id);

create policy "Users can insert own analyses"
  on public.analyses for insert
  with check (auth.uid() = owner_id);

create policy "Users can update own analyses"
  on public.analyses for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Users can delete own analyses"
  on public.analyses for delete
  using (auth.uid() = owner_id);

-- ==============================================================================
-- 5. Storage Bucket & Policies Setup
-- ==============================================================================
-- Insert private bucket if storage schema exists
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'case-evidence',
  'case-evidence',
  false,
  10485760, -- 10MB limit per file
  array[
    'image/png',
    'image/jpeg',
    'image/webp',
    'application/pdf',
    'audio/wav',
    'audio/mpeg',
    'audio/ogg',
    'text/plain'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760;

-- Storage Policy: Users can select objects in their user folder (<userId>/...)
create policy "Users can read own evidence objects"
  on storage.objects for select
  using (
    bucket_id = 'case-evidence'
    and (storage.foldername(name))[1] = (auth.uid())::text
  );

-- Storage Policy: Users can insert objects into their user folder (<userId>/...)
create policy "Users can upload own evidence objects"
  on storage.objects for insert
  with check (
    bucket_id = 'case-evidence'
    and (storage.foldername(name))[1] = (auth.uid())::text
  );

-- Storage Policy: Users can delete objects in their user folder (<userId>/...)
create policy "Users can delete own evidence objects"
  on storage.objects for delete
  using (
    bucket_id = 'case-evidence'
    and (storage.foldername(name))[1] = (auth.uid())::text
  );
