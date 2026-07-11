-- ============================================================
-- TreeFi -- Full Schema Reset
-- Run this entire script in: Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Drop old Prisma-generated tables (safe -- CASCADE removes FKs too)
DROP TABLE IF EXISTS "Contribution" CASCADE;
DROP TABLE IF EXISTS "Listing" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;
DROP TABLE IF EXISTS contributions CASCADE;
DROP TABLE IF EXISTS listings CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 2. Drop old RPC if it exists from a previous attempt
DROP FUNCTION IF EXISTS increment_funding(UUID, FLOAT);

-- ============================================================
-- 3. Create fresh tables
-- ============================================================

-- users: mirrors Supabase Auth users (same UUID id)
CREATE TABLE users (
  id          UUID        PRIMARY KEY,
  email       TEXT        UNIQUE NOT NULL,
  name        TEXT,
  upi_id      TEXT,
  upi_name    TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- listings: green space fundraising campaigns
CREATE TABLE listings (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT        NOT NULL,
  description     TEXT        NOT NULL,
  type            TEXT        NOT NULL,
  location        TEXT        NOT NULL,
  image_url       TEXT,
  funding_goal    FLOAT       NOT NULL,
  current_funding FLOAT       DEFAULT 0,
  facebook_url    TEXT,
  instagram_url   TEXT,
  youtube_url     TEXT,
  user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- contributions: individual donations against a listing
CREATE TABLE contributions (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  amount          FLOAT       NOT NULL,
  donor_name      TEXT        NOT NULL DEFAULT 'Anonymous',
  donor_email     TEXT,
  transaction_ref TEXT,
  status          TEXT        DEFAULT 'PENDING',
  listing_id      UUID        NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  donor_id        UUID,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. Disable Row Level Security (simple mode -- enable later)
-- ============================================================
ALTER TABLE users        DISABLE ROW LEVEL SECURITY;
ALTER TABLE listings     DISABLE ROW LEVEL SECURITY;
ALTER TABLE contributions DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- 5. RPC: Atomic funding increment (avoids race conditions)
-- ============================================================
CREATE OR REPLACE FUNCTION increment_funding(p_listing_id UUID, p_amount FLOAT)
RETURNS void
LANGUAGE sql
AS $$
  UPDATE listings
  SET current_funding = current_funding + p_amount,
      updated_at = NOW()
  WHERE id = p_listing_id;
$$;
