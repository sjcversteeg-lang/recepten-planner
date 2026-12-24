# Architectuur

Doel: een app die iedereen in het gezin snapt, en die we stap voor stap kunnen uitbreiden.
Daarom bewust simpel: gewone HTML, CSS en JavaScript, zonder build-stap of framework.
GitHub Pages serveert de bestanden zoals ze in de repository staan.

## Bestanden

```
index.html            Opbouw van de pagina + tabbalk onderin
css/style.css         Stijl (wit, grijze vlakken, zwart, één groen accent; zie ontwerp-mockups)
js/app.js             Alle schermen + de router (adresbalk #/week, #/recept/<id>, …)
js/logic.js           Rekenwerk zonder scherm: datums, voorstel, boodschappenlijst, voorraad
js/store.js           Opslag: laden, bewaren, back-up, delen. Enige plek die localStorage aanraakt
js/cloud.js           Gedeelde opslag in Supabase (inloggen, lezen, schrijven); alleen via store.js
js/config.js          Supabase project-URL en publishable key (leeg = alleen dit apparaat)
js/vendor/            Vaste kopie van de Supabase-bibliotheek
.github/workflows/    Supabase wakker houden: om de 3 dagen een klein verzoek aan de database
data/recepten.json    De receptendatabase (schema_versie 2), bron voor nieuwe recepten
manifest.webmanifest  Zodat de app op het beginscherm van een telefoon kan
```

## Schermen (routes)

| Adres | Scherm |
|---|---|
| `#/week?week=JJJJ-MM-DD` | Weekmenu (eerste dag van de week, standaard vrijdag; zonder = deze week) |
| `#/recepten` | Receptenlijst en eetgeschiedenis |
| `#/recept-nieuw?naam=…&datum=…` | Recept toevoegen (naam vooraf ingevuld vanuit zoeken; met `datum` meteen ingepland) |
| `#/recept-aanpassen/<id>` | Eigen recept aanpassen (alleen recepten met `in_app_toegevoegd`) |
| `#/recept/<id>` | Recept bekijken (`?datum=` voor de context van die dag) |
| `#/boodschappen?week=…` | Boodschappenlijst van een week |
| `#/lijsten` | Opgeslagen boodschappenlijsten |
| `#/voorraad` | Voorraad |
| `#/instellingen` | Instellingen en back-up |

Elk scherm is een functie `schermX()` die `{ html, koppel }` teruggeeft: eerst wordt de HTML getekend, daarna koppelt `koppel()` de knoppen. Na elke wijziging: `opslaan()` en `render()`.

## Datamodel (localStorage-sleutel `receptenplanner.v1`)

```js
{
  versie: 2,
  bronBijgewerkt: "2026-10-27",          // datum van data/recepten.json
  instellingen: {
    koks: [{ naam: "Bas", kind: false }, …],
    dagen: { 1: { kok: "Bas", vrij: null, voetbal: true, voetbalTekst: "Koob 18:30" }, …
             5: { …, vastRecept: "kippenbout-met-aardappelpartjes-en-sla" }, … 7: … },  // 1 = maandag
    weekStart: 5,                        // eerste dag van de week: vrijdag t/m donderdag (instelbaar)
    weekMix: { vis: 1, vlees: 3, vegetarisch: 3 },
    etenstijd: "18:00", etenstijdVoetbal: "17:30", eetDuur: 30,
    vasteBoodschappen: [{ id, naam, aantal, eenheid, elkeWeken, productnummer, prijs, laatst }],
    aanbiedingen: "prei, broccoli",
    personen: 5                          // recepten worden hierop omgerekend
  },
  recepten: [ /* schema van recepten.json, plus: frequentie_weken, snel, kinderen_kunnen, nieuw;
                 per ingrediënt: ah: { productnummer, verpakking, verpakking_naam, prijs } */ ],
  verwijderdeRecepten: ["id", …],        // zodat ze niet terugkomen uit recepten.json
  weken: {
    "2026-10-28": {                     // eerste dag van de week (weekStart)
      dagen: { "2026-10-26": { recept: "id", kok: "Inge", voetbal: false, notitie: "",
                               vrijeTekst: "",          // bijv. "afhalen": geen recept, telt als gevuld (v0.8)
                               voorgesteld: ["id", …] }, … },   // voorgesteld: wat het voorstel voor deze dag al liet zien
      extra: [{ id, naam, aantal, eenheid, prijs }],           // extra boodschappen
      aanpassingen: { "<naam>|<eenheid>": { delta, weg, opVoorraad } }  // handmatig op de lijst
    }
  },
  voorraad: [{ id, naam, hoeveelheid, eenheid, plek: "vriezer|koelkast|kast|garage|overig" }],
  voorraadGecontroleerd: "2026-10-30", // laatste keer *Klopt* bij Voorraad
  geschiedenis: [{ datum, recept, kok }],
  lijsten: [{ id, week, datum, totaal, regels: [{ naam, aantal, eenheid, productnummer, prijs }] }],
  waardering: { "<recept-id>": { "Pien": { lekker: true, kan: true } } }   // hartje en ster
}
```

`data/recepten.json` is de receptendatabase. Recepten worden daar aangepast (door Claude of in GitHub), niet in de
app. Bij het opstarten neemt de app de nieuwste versie over. Een nieuw recept heeft `nieuw: true`; zodra het 4
hartjes heeft (`LIKES_VOOR_VAST`) telt het als vast recept. Later zetten we dan ook `nieuw: false` in het bestand.

**Soort gerecht (v0.4).** Elk recept heeft `soort`: `hoofdgerecht` (standaard), `bijgerecht`, `basisrecept`,
`snack` of `feestgerecht` (codelijst in recepten.json). `isHoofdgerecht` in logic.js: alleen hoofdgerechten komen in
het weekvoorstel. Zo kunnen ook deeg, currypasta en bijgerechten uit Notion in de database staan.

**Zelf een recept toevoegen (v0.4).** Het formulier (`schermReceptInvoer` in app.js) leest ingrediënten per regel
(`leesIngredient` in logic.js): getal of bereik (`1-2`, `2 tot 3`, `½`, `1,5`), eenheid (g, kg, ml, dl/cl → ml, l,
el, tl, teen, blik, pot, pak, zak, flesje, snuf, bos; anders `stuk`), naam, en na een komma of tussen haakjes de
toelichting. Kruiden en olie die in andere recepten `voorraadkast` zijn, krijgen dat ook (aan/uit te tikken).
`receptUitInvoer` maakt er een recept van met alle velden van schema 2, `status` *concept* (of *alleen_naam* zonder
ingrediënten of stappen), `nieuw: true`, `te_controleren: true`, open vragen voor wat ontbreekt, en het app-veld
`in_app_toegevoegd` (datum). Zo'n recept staat alleen in localStorage van dat apparaat. *Doorgeven* kopieert
`receptVoorDatabase(r)`: één regel JSON die Claude zo in `data/recepten.json` (en de projectbestanden) zet. Staat het
id daarna in recepten.json, dan neemt de database het over en verdwijnt `in_app_toegevoegd` vanzelf.

Vanaf versie 2 migreert `store.js` oude gegevens: week vanaf woensdag, *la* wordt *kast* (flesjes naar *garage*),
vrijdag vast kippenbout. Oude weken (vanaf maandag) blijven bewaard.

Vanaf versie 3 (v0.6) begint de week op vrijdag: de migratie zet `weekStart` op 5. Wordt een week voor het eerst
aangemaakt, dan neemt `week()` in `logic.js` dagen over die al in een andere week staan (zelfde datum). Zo blijft wat
al gepland was staan als de eerste dag van de week verandert, ook als je dat later nog eens wijzigt in Instellingen.

**Omrekenen:** hoeveelheden staan in `recepten.json` zoals in het originele recept, voor `porties` personen.
De app vermenigvuldigt met `instellingen.personen / porties` (`factor` en `geschaald` in logic.js) en rondt af:
stuks, tenen, blikken op halven naar boven, grammen en milliliters op 5, lepels op halven.

## Regels

**Voorstel** (`maakVoorstel` in logic.js), per lege dag (of per dag via *Ander voorstel*). Elk recept krijgt een score; de app loot daarna
tussen alle recepten die hoogstens 25 punten onder de beste zitten (`VOORSTEL_MARGE`, `kiesGewogen`), hoe hoger
de score hoe groter de kans. Zo wint niet steeds hetzelfde recept (v0.8):
- dagen met een vast recept (vrijdag kippenbout) worden bij een nieuwe week al ingevuld
- nooit een recept dat in de 14 dagen voor de week gegeten is (geschiedenis) of op het menu stond
  (`NIET_HERHALEN_DAGEN`, `recentGegeten`); het vaste recept van vrijdag valt hier niet onder
- per dag nooit twee keer hetzelfde voorstel: wat al voorgesteld is staat in `dag.voorgesteld`;
  hoogstens 5 voorstellen per dag (`MAX_VOORSTELLEN`), daarna zoekt de kok zelf een recept
- elke groente hoogstens één keer per week (`groentenVan`, lijst `GROENTEN` in logic.js), behalve paprika,
  champignon, ui, knoflook, tomaat, courgette en wortel. De app zoekt de groente in de receptnaam en de
  hoofdingrediënten; bij recepten zonder ingrediëntenlijst dus alleen in de naam. Een nieuwe groente toevoegen = een
  regel in `GROENTEN`
- weekmix: + 40 als er van die soort (vis, vlees, vega) nog avonden over zijn, − 60 als de soort al vol is;
  een recept met meer soorten (stamppot met kaas of spek) telt als de soort met de meeste ruimte
- + aantal dagen sinds laatst gegeten (max 60); nog nooit gegeten telt als 60
- − 100 als het recept korter geleden is gegeten dan de ingestelde frequentie
- + 25 per product uit de aanbieding in naam of ingrediënten; + 10 per seizoensgroente van die maand
- voetbal (`voetbalPunten`): + 20 als het recept snel is (vinkje *snel* of max. 30 min), − 20 als het langer dan
  45 min duurt, 0 als de tijd onbekend is of 31–45 min
- kok is een kind: + 40 als dat kind een ster gaf (kan ik maken), + 15 als een ander kind een ster gaf, anders − 10
- + 5 per hartje (vind ik lekker)
- + 5 als het recept meer dan alleen een naam heeft
- hoogstens één nieuw recept per week, met − 20 zodat bekende recepten voorgaan
- verse pasta (ravioli, tortellini, verse tagliatelle …) alleen als die bij de aanbiedingen staat met 1+1
  ("verse pasta 1+1" of "ravioli 1+1"); anders wordt het recept overgeslagen (`versePastaToegestaan`)

**Boodschappenlijst** (`boodschappen`): ingrediënten met dezelfde naam en eenheid worden opgeteld.
Daarvan gaat af wat in de voorraad staat (zelfde naam en eenheid). Is een verpakkingsgrootte bekend,
dan wordt afgerond naar hele verpakkingen en het restje getoond (1,5 zak nodig → 2 kopen, 0,5 over).
Ingrediënten *uit de kast* en alles wat al in voorraad is staan standaard onder *Op voorraad*.
`ah.verpakking` staat in dezelfde eenheid als het ingrediënt (2 blik → verpakking 1, 400 g → verpakking 400).
Welke producten biologisch moeten, staat in de AH-opdracht (zie docs/AH-BESTELLEN.md), niet per recept.

**Tijden**: bij voetbal is de etenstijd de tijd uit de voetbaltekst min `eetDuur` ("Maup 17:30" → 17:00).
*Begin met koken om* = etenstijd min de bereidingstijd (zonder tijd 45 minuten).

**Vaste boodschappen** komen op de lijst als ze `elkeWeken` weken niet gekocht zijn; *Boodschappen zijn binnen*
zet `laatst` op de week.

**Voorraad**: *Boodschappen zijn binnen* telt het gekochte op bij de voorraad; *Gekookt* trekt de
hoeveelheden van het recept eraf. Zo blijven restjes vanzelf staan.

## Gedeelde gegevens (v0.7)

`js/store.js` bewaart altijd in localStorage (werkt offline) en, als `js/config.js` is ingevuld en je bent
ingelogd, ook in Supabase via `js/cloud.js`. Eén rij `planner` (id `gezin`) met alle gegevens behalve de
recepten uit recepten.json, plus volgnummer `rev` tegen gelijktijdig overschrijven. Toegang via inloglink per e-mail en
Row Level Security op de tabel `gezinsleden`. Uitleg, instellen en hervatten: [SUPABASE.md](SUPABASE.md),
tabellen en regels: [supabase.sql](supabase.sql).

Extra localStorage-sleutels: `receptenplanner.cloud` (`{ rev, wacht }`) en `receptenplanner.reserve`
(gegevens van dit apparaat die door de gedeelde versie zijn vervangen).

Overige ideeën voor later: agenda "Gezin" automatisch lezen, AH-aanbiedingen ophalen,
recept aanpassen aan de kok, vragen stellen aan de app, ideeën van Maup uit de ideeënkist.
