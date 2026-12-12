// Instellingen voor de gedeelde opslag (Supabase). Zie docs/SUPABASE.md.
// Leeg = de app bewaart alles alleen op dit apparaat, zoals in versie 0.6.
// Deze twee waarden mogen openbaar zijn: de database laat alleen ingelogde gezinsleden
// lezen en schrijven (Row Level Security, zie docs/supabase.sql).
export const SUPABASE_URL = 'https://pycbpqbrdzihfdmxqjgr.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_2xtX2gpm7a-jExF9_f5iYg_GMgy2Z4E'; // de "publishable" (of "anon") key, nooit de secret/service_role key
