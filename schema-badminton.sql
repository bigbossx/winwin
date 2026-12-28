-- Badminton schema. Run in Supabase → SQL Editor → New query → Run.
-- Additive and rerunnable: only creates what is missing, never drops or
-- touches the poker tables.
-- (Do NOT rerun schema.sql on a live DB: it drops all poker data.)

-- ── players (separate from the poker `player` table) ─────────────
create table if not exists badminton_player (
  id          uuid primary key default gen_random_uuid(),
  space       text not null,
  name        text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz,
  deleted_at  timestamptz
);

-- For databases created with an earlier version of this file.
alter table badminton_player add column if not exists avatar text; -- the cartoon character they picked

-- ── venues (where we played) ─────────────────────────────────────
create table if not exists badminton_venue (
  id          uuid primary key default gen_random_uuid(),
  space       text not null,
  name        text not null,
  address     text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz,
  deleted_at  timestamptz
);

-- For databases created with an earlier version of this file.
alter table badminton_venue add column if not exists photo_url text;
alter table badminton_venue add column if not exists location text; -- "longitude,latitude"

-- ── events (one outing: a date at a venue) ───────────────────────
-- Created automatically when the first match of an outing is recorded.
create table if not exists badminton_event (
  id          uuid primary key default gen_random_uuid(),
  space       text not null,
  date        date not null,
  venue_id    uuid references badminton_venue(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz,
  deleted_at  timestamptz
);
-- For databases created with an earlier version of this file.
alter table badminton_event add column if not exists venue_id uuid references badminton_venue(id);

-- ── matches (one row = one game) ─────────────────────────────────
-- a2 / b2 are both null for singles, both set for doubles.
create table if not exists badminton_match (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references badminton_event(id) on delete cascade,
  a1          uuid not null references badminton_player(id),
  a2          uuid references badminton_player(id),
  b1          uuid not null references badminton_player(id),
  b2          uuid references badminton_player(id),
  score_a     int not null check (score_a >= 0),
  score_b     int not null check (score_b >= 0),
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz,
  check (score_a <> score_b),
  check ((a2 is null) = (b2 is null))
);
-- For databases created with an earlier version of this file.
alter table badminton_match add column if not exists note text;

create index if not exists idx_be_space on badminton_event(space, date);
create index if not exists idx_be_venue on badminton_event(venue_id);
create index if not exists idx_bm_event on badminton_match(event_id);
create unique index if not exists uq_bp_name on badminton_player(space, lower(name)) where deleted_at is null;
create unique index if not exists uq_bv_name on badminton_venue(space, lower(name)) where deleted_at is null;

-- ── RLS: same app-layer auth model as schema.sql ─────────────────
alter table badminton_player enable row level security;
alter table badminton_venue enable row level security;
alter table badminton_event enable row level security;
alter table badminton_match enable row level security;

drop policy if exists anon_all on badminton_player;
drop policy if exists anon_all on badminton_venue;
drop policy if exists anon_all on badminton_event;
drop policy if exists anon_all on badminton_match;
create policy anon_all on badminton_player for all to anon using (true) with check (true);
create policy anon_all on badminton_venue for all to anon using (true) with check (true);
create policy anon_all on badminton_event for all to anon using (true) with check (true);
create policy anon_all on badminton_match for all to anon using (true) with check (true);
