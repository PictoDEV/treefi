import { createClient } from '@supabase/supabase-js';

// Server-only admin client that bypasses Row Level Security.
// NEVER import this in 'use client' components.
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default supabaseAdmin;
