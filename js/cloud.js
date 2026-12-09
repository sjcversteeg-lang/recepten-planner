// Gedeelde opslag in Supabase: één rij met alle gezinsgegevens (tabel planner, id 'gezin').
// Alleen store.js en het inlogscherm gebruiken dit bestand. Zie docs/ARCHITECTUUR.md en docs/SUPABASE.md.
// Gelijktijdig wijzigen: elke rij heeft een volgnummer (rev). We schrijven alleen als het
// volgnummer nog klopt; anders heeft een ander apparaat net iets bewaard en laden we dat eerst.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const RIJ = 'gezin';
let client = null;

export const aan = () => Boolean(SUPABASE_URL && SUPABASE_KEY);

async function sb() {
  if (client) return client;
  if (!window.supabase) {
    await new Promise((ok, fout) => {
      const s = document.createElement('script');
      s.src = 'js/vendor/supabase-2.120.0.js';
      s.onload = ok; s.onerror = () => fout(new Error('Supabase kon niet laden'));
      document.head.appendChild(s);
    });
  }
  client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' } });
  return client;
}

export async function gebruiker() {
  if (!aan()) return null;
  const { data } = await (await sb()).auth.getSession();
  return data.session?.user || null;
}

export async function stuurCode(email) {
  const { error } = await (await sb()).auth.signInWithOtp({
    email, options: { emailRedirectTo: location.origin + location.pathname },
  });
  if (error) throw new Error(error.status === 429 ? 'Te veel inlogmails aangevraagd. Wacht een uur of gebruik de laatste mail.' : error.message);
}

export async function controleerCode(email, code) {
  const { error } = await (await sb()).auth.verifyOtp({ email, token: code, type: 'email' });
  if (error) throw new Error('Deze code klopt niet of is verlopen. Vraag een nieuwe aan.');
}

export async function uitloggen() { await (await sb()).auth.signOut(); }

// Hoort dit e-mailadres bij het gezin? (tabel gezinsleden, alleen eigen rij zichtbaar)
export async function isGezinslid() {
  const { data, error } = await (await sb()).from('gezinsleden').select('email').limit(1);
  if (error) throw error;
  return data.length > 0;
}

// Haalt de gezinsgegevens op: { data, rev } of null als er nog niets staat.
export async function haalOp() {
  const { data, error } = await (await sb()).from('planner').select('data, rev').eq('id', RIJ).maybeSingle();
  if (error) throw error;
  return data;
}

export async function haalRev() {
  const { data, error } = await (await sb()).from('planner').select('rev').eq('id', RIJ).maybeSingle();
  if (error) throw error;
  return data?.rev ?? null;
}

// Bewaart; geeft het nieuwe volgnummer terug, of null als een ander apparaat ons voor was.
export async function bewaar(data, rev, door) {
  const c = await sb();
  const nu = new Date().toISOString();
  if (rev == null) {
    const { error } = await c.from('planner').insert({ id: RIJ, data, rev: 1, bijgewerkt: nu, door });
    if (error) { if (error.code === '23505') return null; throw error; }
    return 1;
  }
  const { data: rijen, error } = await c.from('planner').update({ data, rev: rev + 1, bijgewerkt: nu, door })
    .eq('id', RIJ).eq('rev', rev).select('rev');
  if (error) throw error;
  return rijen.length ? rijen[0].rev : null;
}
