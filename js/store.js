// Opslag van alle gegevens. Alles wat de app leest of schrijft gaat via dit bestand.
// Altijd: een kopie in de browser (localStorage), zodat de app ook zonder internet werkt.
// Sinds v0.7: als js/config.js is ingevuld en je bent ingelogd, deelt het gezin alles via
// Supabase (zie js/cloud.js, docs/SUPABASE.md en docs/ARCHITECTUUR.md).
import * as cloud from './cloud.js';

const SLEUTEL = 'receptenplanner.v1';
const META = 'receptenplanner.cloud'; // { rev, wacht }: laatst bekende volgnummer, en of er nog iets verstuurd moet worden
const RESERVE = 'receptenplanner.reserve'; // gegevens van dit apparaat die door de gedeelde versie zijn vervangen
export const DATA_VERSIE = 3;

export const db = { data: null };

export function standaardInstellingen() {
  return {
    // Het hele gezin. kind: true = recept moet eenvoudig kunnen; kookt: false = kookt (nog) niet,
    // maar geeft wel hartjes en sterren.
    koks: [
      { naam: 'Bas', kind: false },
      { naam: 'Inge', kind: false },
      { naam: 'Pien', kind: true },
      { naam: 'Maup', kind: true },
      { naam: 'Koob', kind: true, kookt: false },
    ],
    // Standaard per weekdag (1 = maandag … 7 = zondag). Geldt voor elke nieuwe week.
    dagen: {
    // Kok en voetbal ma-do komen uit de agenda Gezin (vaste afspraken, okt 2026).
      1: { kok: 'Bas', vrij: null, voetbal: true, voetbalTekst: 'Koob 18:30' },
      2: { kok: 'Pien', vrij: null, voetbal: true, voetbalTekst: 'Maup 17:30' },
      3: { kok: 'Maup', vrij: 'Bas', voetbal: true, voetbalTekst: 'Koob 18:30' },
      4: { kok: 'Inge', vrij: 'Inge', voetbal: true, voetbalTekst: 'Maup 18:30' },
      // vastRecept: dit gerecht staat elke week op deze dag (wens van Inge: vrijdag kippenbout).
      5: { kok: 'Inge', vrij: 'Inge', voetbal: false, voetbalTekst: '', vastRecept: 'kippenbout-met-aardappelpartjes-en-sla' },
      6: { kok: 'Bas', vrij: null, voetbal: false, voetbalTekst: '' },
      7: { kok: 'Bas', vrij: null, voetbal: false, voetbalTekst: '' },
    },
    // Eerste dag van de week (1 = maandag … 7 = zondag). De week loopt tot en met de dag ervoor.
    // Sinds v0.6 standaard vrijdag (wens Bas); in te stellen bij Instellingen.
    weekStart: 5,
    // Weekmix: zoveel avonden per soort gerecht.
    weekMix: { vis: 1, vlees: 3, vegetarisch: 3 },
    etenstijd: '18:00',
    etenstijdVoetbal: '17:30', // alleen als er geen tijd bij het voetbal staat
    eetDuur: 30, // minuten om te eten voor het voetbal
    // Vaste boodschappen: { id, naam, aantal, eenheid, elkeWeken, productnummer, prijs, laatst }
    vasteBoodschappen: [],
    aanbiedingen: '',
    personen: 5, // recepten worden hierop omgerekend
  };
}

function nieuweData() {
  return {
    versie: DATA_VERSIE,
    bronBijgewerkt: null,
    instellingen: standaardInstellingen(),
    recepten: [],
    verwijderdeRecepten: [],
    weken: {},
    voorraad: [],
    geschiedenis: [],
    lijsten: [],
    // per recept per persoon: { lekker: true, kan: true } (hartje en ster)
    waardering: {},
    voorraadGecontroleerd: null, // datum waarop de voorraad voor het laatst is nagekeken
  };
}

// Zorgt dat elk recept alle velden heeft (ook de velden die de app toevoegt).
export function normaliseerRecept(r) {
  const leeg = {
    id: null, naam: '', soort: 'hoofdgerecht', dieet: [], basis: null, bron: null, porties: null,
    bereidingstijd_min: null, bereidingstijd_max: null, ingredienten: [], stappen: [],
    varianten: [], status: 'alleen_naam', afgeleid: [], open_vragen: [], te_controleren: false,
    // velden van de app
    frequentie_weken: null, snel: false, kinderen_kunnen: false, nieuw: false,
    bewerkt_in_app: false, // true = in de app aangepast; dan niet meer overschrijven vanuit recepten.json
    in_app_toegevoegd: null, // datum: zelf ingevoerd in de app en (nog) niet in recepten.json
  };
  const uit = { ...leeg, ...r };
  uit.ingredienten = (uit.ingredienten || []).map(normaliseerIngredient);
  return uit;
}

export function normaliseerIngredient(i) {
  const uit = {
    naam: '', hoeveelheid: null, hoeveelheid_max: null, eenheid: null, toelichting: null,
    groep: 'hoofd', voorraadkast: false, ...i,
  };
  uit.ah = { productnummer: null, verpakking: null, verpakking_naam: null, prijs: null, ...(i.ah || {}) };
  return uit;
}

function vulAan(data) {
  const basis = nieuweData();
  for (const k of Object.keys(basis)) if (data[k] === undefined) data[k] = basis[k];
  data.instellingen = { ...standaardInstellingen(), ...data.instellingen };
  data.recepten = data.recepten.map(normaliseerRecept);
  if ((data.versie || 1) < 2) {
    // Versie 2 (feedback Inge): week vanaf woensdag, kasten en garage in plaats van de la,
    // vrijdag vast kippenbout. Oude weken (vanaf maandag) blijven bewaard als geschiedenis.
    const st = standaardInstellingen();
    data.instellingen.weekStart = st.weekStart;
    if (data.instellingen.dagen[5] && !data.instellingen.dagen[5].vastRecept) data.instellingen.dagen[5].vastRecept = st.dagen[5].vastRecept;
    for (const v of data.voorraad) if (v.plek === 'la') v.plek = v.eenheid === 'flesje' ? 'garage' : 'kast';
    data.versie = 2;
  }
  if (data.versie < 3) {
    // Versie 3 (v0.6, wens Bas): de week begint op vrijdag in plaats van woensdag.
    // Al geplande dagen schuiven mee naar de nieuwe week, zie week() in logic.js.
    data.instellingen.weekStart = standaardInstellingen().weekStart;
    data.versie = 3;
  }
  return data;
}

// Recepten uit data/recepten.json overnemen. Dat bestand is de receptendatabase: recepten worden
// daar aangepast, niet in de app (wens van Inge). Elke keer laden neemt de nieuwste versie over.
// Een recept dat zelf in de app is ingevoerd blijft staan tot het (met hetzelfde id) in
// recepten.json staat; dan neemt de database het over.
function voegBronToe(data, bron) {
  if (!bron || !Array.isArray(bron.recepten)) return;
  const weg = new Set(data.verwijderdeRecepten);
  for (const r of bron.recepten) {
    if (weg.has(r.id)) continue;
    const n = data.recepten.findIndex(x => x.id === r.id);
    if (n === -1) data.recepten.push(normaliseerRecept(r));
    else data.recepten[n] = normaliseerRecept(r);
  }
  data.bronBijgewerkt = bron.bijgewerkt || null;
}

// ---------- Gedeelde opslag ----------
// status: lokaal (geen Supabase ingesteld), uitgelogd, geen-lid, gedeeld, offline
export const sync = { status: cloud.aan() ? 'offline' : 'lokaal', email: null };
let bron = null;
let meta = leesMeta();
let timer = null, bezig = false, nogmaals = false;
const meldingen = [];
export function bijMelding(fn) { meldingen.push(fn); }
const meld = t => meldingen.forEach(fn => fn(t));

function leesMeta() { try { return { rev: null, wacht: false, ...JSON.parse(localStorage.getItem(META)) }; } catch { return { rev: null, wacht: false }; } }
function zetMeta(m) { meta = m; localStorage.setItem(META, JSON.stringify(m)); }
function bewaarLokaal() { try { localStorage.setItem(SLEUTEL, JSON.stringify(db.data)); } catch (e) { console.error('Opslaan mislukt', e); } }
function bewaarReserve() { try { localStorage.setItem(RESERVE, JSON.stringify({ ...db.data, geexporteerd: new Date().toISOString() })); } catch { /* vol */ } }
export const reserve = () => localStorage.getItem(RESERVE);
const heeftEigenData = () => { const d = db.data; return d.geschiedenis.length || d.voorraad.length || d.lijsten.length
  || Object.values(d.weken).some(w => Object.values(w.dagen || {}).some(x => x.recept)); };

// Recepten uit recepten.json halen we elke keer opnieuw op; die gaan niet mee naar de database.
const voorCloud = data => ({ ...data, recepten: data.recepten.filter(r => r.in_app_toegevoegd) });
function neemOver(rij) {
  const d = vulAan(rij.data);
  const ids = new Set(d.recepten.map(r => r.id));
  for (const r of db.data?.recepten || []) if (!r.in_app_toegevoegd && !ids.has(r.id)) d.recepten.push(r);
  voegBronToe(d, bron);
  db.data = d;
  zetMeta({ rev: rij.rev, wacht: false });
  bewaarLokaal();
}

// Verbinden met de gedeelde opslag. De eerste keer gaat de planning van dit apparaat mee.
export async function verbind() {
  if (!cloud.aan()) return;
  try {
    const user = await cloud.gebruiker();
    if (!user) { sync.status = 'uitgelogd'; sync.email = null; return; }
    sync.email = user.email;
    if (!await cloud.isGezinslid()) { sync.status = 'geen-lid'; return; }
    const rij = await cloud.haalOp();
    if (!rij) {
      // Nog niets gedeeld: de gegevens van dit apparaat worden de gezinsgegevens.
      const rev = await cloud.bewaar(voorCloud(db.data), null, sync.email);
      if (rev == null) return verbind(); // een ander apparaat was net eerder
      zetMeta({ rev, wacht: false });
      meld('Je planning staat nu in de gedeelde opslag.');
    } else if (meta.wacht && meta.rev === rij.rev) {
      sync.status = 'gedeeld';
      await stuurNu(); // zonder internet gewijzigd en niemand anders heeft iets bewaard: nu versturen
    } else if (meta.wacht || meta.rev !== rij.rev) {
      if (meta.wacht || (meta.rev == null && heeftEigenData())) bewaarReserve(); // niets weggooien zonder kopie
      neemOver(rij);
    }
    sync.status = 'gedeeld';
  } catch (e) {
    console.warn('Gedeelde opslag niet bereikbaar', e);
    sync.status = 'offline';
  }
}

async function stuurNu() {
  if (bezig) { nogmaals = true; return; }
  bezig = true;
  try {
    const rev = await cloud.bewaar(voorCloud(db.data), meta.rev, sync.email);
    if (rev == null) {
      bewaarReserve();
      neemOver(await cloud.haalOp());
      meld('Iemand anders paste net ook iets aan. Je ziet nu de nieuwste versie; doe je laatste wijziging zo nodig opnieuw.');
      wijzigingen.forEach(fn => fn());
    } else {
      zetMeta({ rev, wacht: false });
      sync.status = 'gedeeld';
    }
  } catch (e) {
    console.warn('Versturen mislukt', e);
    sync.status = 'offline';
  } finally {
    bezig = false;
    if (nogmaals) { nogmaals = false; stuurNu(); }
  }
}
const wijzigingen = [];
export function bijWijziging(fn) { wijzigingen.push(fn); }

// Kijkt of een ander apparaat iets heeft bewaard. true = de gegevens zijn vernieuwd.
export async function ververs() {
  if (!cloud.aan() || bezig || timer) return false;
  const voor = sync.status, rev = meta.rev;
  if (sync.status !== 'gedeeld') { await verbind(); return sync.status !== voor || meta.rev !== rev; }
  try {
    const nieuw = await cloud.haalRev();
    if (nieuw != null && nieuw !== meta.rev && !meta.wacht) { neemOver(await cloud.haalOp()); return true; }
  } catch { sync.status = 'offline'; return voor !== 'offline'; }
  return false;
}

export async function inloggenCode(email) { await cloud.stuurCode(email); }
export async function inloggen(email, code) { await cloud.controleerCode(email, code); await verbind(); }
export async function uitloggen() { await cloud.uitloggen(); sync.status = 'uitgelogd'; sync.email = null; zetMeta({ rev: null, wacht: false }); }

export async function laad() {
  let data = null;
  try { data = JSON.parse(localStorage.getItem(SLEUTEL)); } catch { data = null; }
  if (!data || typeof data !== 'object') data = nieuweData();
  vulAan(data);
  try {
    const res = await fetch('data/recepten.json', { cache: 'no-cache' });
    if (res.ok) bron = await res.json();
  } catch { /* offline: we werken met wat er al is */ }
  voegBronToe(data, bron);
  db.data = data;
  bewaarLokaal();
  await verbind();
  return db.data;
}

export function bewaar() {
  bewaarLokaal();
  const verbonden = sync.status === 'gedeeld' || (sync.status === 'offline' && meta.rev != null);
  if (!verbonden) return;
  zetMeta({ ...meta, wacht: true });
  clearTimeout(timer);
  timer = setTimeout(() => { timer = null; if (sync.status === 'gedeeld') stuurNu(); else verbind(); }, 800);
}

export function exporteer() {
  return JSON.stringify({ ...db.data, geexporteerd: new Date().toISOString() }, null, 2);
}

export function importeer(tekst) {
  const data = JSON.parse(tekst);
  if (!data || !Array.isArray(data.recepten)) throw new Error('Dit is geen back-up van de recepten planner.');
  delete data.geexporteerd;
  db.data = vulAan(data);
  voegBronToe(db.data, bron);
  bewaar();
}

export async function wisAlles() {
  db.data = vulAan(nieuweData());
  voegBronToe(db.data, bron);
  bewaar();
}
