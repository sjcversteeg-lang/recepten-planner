# Gedeelde opslag met Supabase

Sinds v0.7 kan het hele gezin dezelfde planning, boodschappenlijst en voorraad zien: plannen op de
laptop, koken met de telefoon. De gegevens staan in een gratis Supabase-project (EU, Frankfurt).
Zonder Supabase werkt de app zoals eerder: alles alleen op het eigen apparaat.

## Zo stel je het in (eenmalig, Bas, ca. 15 minuten op de Windows-laptop)

1. Ga naar **supabase.com**, klik **Start your project** en kies **Continue with GitHub** (hetzelfde account als de app).
2. Klik **New project**.
   - Name: `recepten-planner`
   - Database password: klik **Generate a password** en bewaar het in je wachtwoordbeheer. De app gebruikt het niet.
   - Region: **Central EU (Frankfurt)**. Plan: **Free**.
   - Klik **Create new project** en wacht tot het klaar is (1 à 2 minuten).
3. Links in het menu: **SQL Editor** → **New query**.
   - Open [docs/supabase.sql](supabase.sql) op GitHub, klik rechtsboven op het kopieer-icoon en plak alles in het vak.
   - Vervang onderaan `bas@voorbeeld.nl` en `inge@voorbeeld.nl` door de echte e-mailadressen (kleine letters). Voeg een regel toe voor Pien en Maup als zij ook inloggen, bijvoorbeeld `('pien@...'),`.
   - Klik **Run**. Je ziet *Success. No rows returned*.
4. Links: **Authentication** → **URL Configuration**. Zet *Site URL* op
   `https://sjcversteeg-lang.github.io/recepten-planner/` en klik **Save**.
5. Klik bovenaan op **Connect** (of **Project Settings** → **API Keys**) en kopieer:
   - de **Project URL** (`https://…supabase.co`)
   - de **publishable key** (begint met `sb_publishable_`, bij oudere projecten heet hij *anon public*).
   Stuur die twee naar Claude in de projectchat, of zet ze zelf in `js/config.js`.
   **Nooit** de *secret* of *service_role* key: die geeft volledige toegang.

## Inloggen (elk apparaat één keer)

Open de app. Je ziet *Inloggen*: vul je e-mailadres in en tik **Stuur inloglink**. Open de e-mail **op hetzelfde apparaat**
en tik op de link; de app gaat open en je bent ingelogd. (Staat de app op het beginscherm van een iPhone, dan opent de link
in Safari. Log dan ook in Safari in, of gebruik de app voortaan via Safari.)
De eerste die inlogt neemt de planning van zijn apparaat mee naar de gedeelde opslag. Wie daarna inlogt
krijgt de gedeelde planning; wat er eerder op dat apparaat stond blijft bewaard onder
*Instellingen → Gedeelde opslag → Oude gegevens van dit apparaat*.

Supabase verstuurt zonder eigen mailserver maar een paar e-mails per uur. Log dus apparaat voor apparaat in;
zie je *Te veel inlogmails aangevraagd*, wacht dan een uur.

## Iemand toevoegen of weghalen

Supabase → **SQL Editor** → New query:
- toevoegen: `insert into public.gezinsleden values ('naam@voorbeeld.nl');`
- weghalen: `delete from public.gezinsleden where email = 'naam@voorbeeld.nl';`

## Wakker houden (automatisch)

Een gratis project pauzeert na 7 dagen zonder gebruik. Daarom draait in GitHub de workflow
**Supabase wakker houden** (`.github/workflows/supabase-wakker-houden.yml`). Om de 3 dagen doet die één
klein verzoek aan de database (een select op `planner` met de openbare key uit `js/config.js`).
De database weigert dat netjes (anoniem mag niets lezen), maar telt het wel als gebruik. Er worden geen
gegevens gelezen of gewijzigd, en er zijn geen geheimen voor nodig.

- **Controleren of hij werkt:** GitHub → repository → tab **Actions** → *Supabase wakker houden*. Een groen vinkje is goed.
- **Met de hand starten:** op diezelfde pagina **Run workflow** → **Run workflow**.
- **Rood kruis:** het project is waarschijnlijk al gepauzeerd. Doe *Restore project* (hieronder) en start de workflow daarna met de hand.
- **Let op:** GitHub zet geplande workflows uit als er 60 dagen niets in de repository is veranderd. Je krijgt dan
  een e-mail van GitHub; klik daarin (of bij Actions → *Supabase wakker houden*) op **Enable workflow**.
- Gaat de app weer elke paar dagen gebruikt worden, dan mag de workflow blijven staan; hij kost niets
  (openbare repository, minder dan een minuut per keer).

## Als het project gepauzeerd is

Een gratis project pauzeert na 7 dagen zonder gebruik (bijvoorbeeld na een vakantie). De app meldt dan
*Geen verbinding met de gedeelde opslag* en werkt gewoon door op het apparaat zelf.
Hervatten: ga naar supabase.com → je project → **Restore project** (duurt een paar minuten).
Daarna verstuurt de app de wijzigingen die nog wachtten vanzelf. Na 90 dagen pauze kan herstellen niet meer
via de knop; maak daarom af en toe een back-up (*Instellingen → Back-up maken*).

## Beveiliging

- Alleen e-mailadressen in de tabel `gezinsleden` kunnen lezen en schrijven (Row Level Security).
  Iemand anders kan wel een inloglink aanvragen, maar ziet niets en kan niets bewaren.
- De project-URL en de publishable key staan openbaar in `js/config.js`; dat is zo bedoeld, de regels in de database beschermen de gegevens.
- In de database staan alleen planning, voorraad, lijsten, instellingen en eigen recepten. Geen AH-wachtwoord en geen betaalgegevens.
- De Supabase-bibliotheek staat vast in de repository (`js/vendor/supabase-2.120.0.js`), dus er wordt geen code van een andere site geladen.

## Hoe het werkt (techniek)

Zie ook [ARCHITECTUUR.md](ARCHITECTUUR.md). Alles staat in één rij (`planner`, id `gezin`) als JSON, met een
volgnummer `rev`. `js/store.js` bewaart altijd eerst in de browser en stuurt 0,8 seconde later naar Supabase,
alleen als `rev` nog klopt. Was een ander apparaat net eerder, dan laadt de app de nieuwste versie en meldt dat.
Bij openen van de app, bij terugkomen in beeld en elke minuut kijkt de app of er iets nieuws is.
Recepten uit `data/recepten.json` gaan niet mee naar de database (die komen altijd uit de repository); zelf
ingevoerde recepten wel.
