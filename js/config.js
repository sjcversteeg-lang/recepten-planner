// Instellingen voor de gedeelde opslag (Supabase). Zie docs/SUPABASE.md.
// Leeg = de app bewaart alles alleen op dit apparaat, zoals in versie 0.6.
// Deze twee waarden mogen openbaar zijn: de database laat alleen ingelogde gezinsleden
// lezen en schrijven (Row Level Security, zie docs/supabase.sql).
export const SUPABASE_URL = '';
export const SUPABASE_KEY = ''; // de "publishable" (of "anon") key, nooit de secret/service_role key
