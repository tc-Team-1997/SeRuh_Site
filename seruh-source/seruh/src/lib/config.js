// ─────────────────────────────────────────────────────────────
// Backend configuration.
// These values are injected at build time. The Supabase anon key
// is designed to be public — real security lives in Row Level
// Security policies on the database (see supabase-setup.sql).
// Service-role keys / database passwords must NEVER appear here.
// ─────────────────────────────────────────────────────────────

export const SUPABASE_URL = '__SUPABASE_URL__'
export const SUPABASE_ANON_KEY = '__SUPABASE_ANON_KEY__'

export const isBackendConfigured =
  SUPABASE_URL.startsWith('https://') && SUPABASE_ANON_KEY.length > 40
