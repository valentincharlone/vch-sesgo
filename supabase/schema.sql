-- Sesgo core schema
-- Run this in the Supabase Dashboard -> SQL Editor on a fresh project.
-- Framing categories are localized for Argentina (kirchnerista / centro / antikirchnerista)
-- instead of the US left/center/right scale. See AGENTS.md sections 7 and 19.

create table if not exists sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  listing_url text not null unique,
  parser_strategy text,
  is_active boolean not null default true,
  logo_url text,
  created_at timestamptz not null default now()
);

create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references sources(id),
  original_url text not null unique,
  canonical_url text,
  title text not null,
  image_url text not null,
  published_at timestamptz not null,
  raw_text text not null,
  scraped_at timestamptz not null default now(),
  analyzed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists article_analyses (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null unique references articles(id),
  summary text not null,
  sentiment_score numeric not null check (sentiment_score >= -1 and sentiment_score <= 1),
  sentiment_label text not null check (sentiment_label in ('positive', 'neutral', 'negative')),
  bias_score numeric not null check (bias_score >= -1 and bias_score <= 1),
  bias_label text not null check (bias_label in ('kirchnerista', 'centro', 'antikirchnerista', 'mixed', 'unclear')),
  kirchnerista_percentage numeric not null check (kirchnerista_percentage >= 0 and kirchnerista_percentage <= 100),
  centro_percentage numeric not null check (centro_percentage >= 0 and centro_percentage <= 100),
  antikirchnerista_percentage numeric not null check (antikirchnerista_percentage >= 0 and antikirchnerista_percentage <= 100),
  confidence numeric not null check (confidence >= 0 and confidence <= 1),
  framing_notes text,
  loaded_terms text[] not null default '{}',
  disclaimer text not null,
  model text not null,
  created_at timestamptz not null default now()
);

create table if not exists logs (
  id uuid primary key default gen_random_uuid(),
  level text not null,
  message text not null,
  context jsonb,
  created_at timestamptz not null default now()
);

create table if not exists oxylabs_schedules (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references sources(id),
  oxylabs_schedule_id text not null unique,
  cron_expression text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists oxylabs_schedule_runs (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid not null references oxylabs_schedules(id),
  oxylabs_run_id text not null,
  oxylabs_job_id text not null,
  result_status text not null,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table sources enable row level security;
alter table articles enable row level security;
alter table article_analyses enable row level security;
alter table logs enable row level security;
alter table oxylabs_schedules enable row level security;
alter table oxylabs_schedule_runs enable row level security;

-- No policies: all access goes through server-side code using the service-role
-- key, which bypasses RLS. This blocks anon/authenticated access via the Data API.
