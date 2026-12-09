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
4. Links: **Authentication** → **Emails** (of *Email Templates*). Doe dit bij **Magic link** én bij **Confirm signup**:
   zet onder de bestaande tekst de regel `<p>Je code: {{ .Token }}</p>` en klik **Save**.
   Zo krijg je een code die je in de app intikt; dat werkt ook als de app op het beginscherm van de telefoon staat.
5. Links: **Authentication** → **URL Configuration**. Zet *Site URL* op
   `https://sjcversteeg-lang.github.io/recepten-planner/` en klik **Save**.
6. Klik bovenaan op **Connect** (of **Project Settings** → **API Keys**) en kopieer:
   - de **Project URL** (`https://…supabase.co`)
   - de **publishable key** (begint met `sb_publishable_`, bij oudere projecten heet hij *anon public*).
   Stuur die twee naar Claude in de projectchat, of zet ze zelf in `js/config.js`.
   **Nooit** de *secret* of *service_role* key: die geeft volledige toegang.

## Inloggen (elk apparaat één keer)

Open de app. Je ziet *Inloggen*: vul je e-mailadres in, tik **Stuur code**, tik de code uit de e-mail in.
De eerste die inlogt neemt de planning van zijn apparaat mee naar de gedeelde opslag. Wie daarna inlogt
krijgt de gedeelde planning; wat er eerder op dat apparaat stond blijft bewaard onder
*Instellingen → Gedeelde opslag → Oude gegevens van dit apparaat*.

Supabase verstuurt zonder eigen mailserver maar een paar e-mails per uur. Log dus apparaat voor apparaat in;
zie je *Te veel codes aangevraagd*, wacht dan een uur.

## Iemand toevoegen of weghalen

Supabase → **SQL Editor** → New query:
- toevoegen: `insert into public.gezinsleden values ('naam@voorbeeld.nl');`
- weghalen: `delete from public.gezinsleden where email = 'naam@voorbeeld.nl';`

## Als het project gepauzeerd is

Een gratis project pauzeert na 7 dagen zonder gebruik (bijvoorbeeld na een vakantie). De app meldt dan
*Geen verbinding met de gedeelde opslag* en werkt gewoon door op het apparaat zelf.
Hervatten: ga naar supabase.com → je project → **Restore project** (duurt een paar minuten).
Daarna verstuurt de app de wijzigingen die nog wachtten vanzelf. Na 90 dagen pauze kan herstellen niet meer
via de knop; maak daarom af en toe een back-up (*Instellingen → Back-up maken*).

## Beveiliging

- Alleen e-mailadressen in de tabel `gezinsleden` kunnen lezen en schrijven (Row Level Security).
  Iemand anders kan wel een code aanvragen, maar ziet niets en kan niets bewaren.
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
