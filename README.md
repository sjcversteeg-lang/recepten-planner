# Recepten planner

Een eenvoudige web-app voor ons gezin: per week de recepten plannen, zien wie er kookt,
het recept van vandaag openen, een boodschappenlijst maken die rekening houdt met de voorraad,
en die lijst doorzetten naar Albert Heijn.

**Openen:** https://sjcversteeg-lang.github.io/recepten-planner/ (werkt zodra GitHub Pages aan staat, zie [docs/GITHUB-PAGES.md](docs/GITHUB-PAGES.md)).

Op je telefoon: open de link in Safari of Chrome en kies *Zet op beginscherm*. Dan staat de app tussen je andere apps.

## Wat kan versie 0.4

| Scherm | Wat je er doet |
|---|---|
| **Week** | Recept van vandaag bovenaan. Per dag: recept (of een vrije tekst zoals *afhalen*), wie kookt, voetbal, wie vrij is. De week loopt van vrijdag tot en met donderdag (eerste dag van de week is in te stellen bij Instellingen). Groot in beeld: hoe laat je moet beginnen met koken. Knop *Voorstel* vult lege dagen met 1× vis, 3× vlees en 3× vega; vrijdag staat vast kippenbout. Niets wat de afgelopen twee weken gegeten is, en elke groente hoogstens één keer per week. Bevalt een dag niet: *Ander voorstel* (max. 5 per dag). Vul in wat er bij AH in de aanbieding is. Bladeren naar vorige/volgende week. |
| **Recepten** | Alle recepten, zoeken en filteren (vega, vlees, vis, snel, kinderen kunnen het, aan te vullen). Recept bekijken (ingrediënten / bereiding, omgerekend naar jullie aantal personen), *Gekookt* aantikken, *Inplannen*. Staat een recept er niet bij? *Recept toevoegen* (ook vanuit zoeken bij een dag): typ naam, soort, ingrediënten (één per regel, met hoeveelheid) en bereiding; de app maakt er het uniforme receptformaat van. Zo'n eigen recept ziet het gezin meteen (met gedeelde opslag); met *Doorgeven* komt het via Claude in `data/recepten.json`. Bestaande recepten pas je aan in `data/recepten.json`, niet in de app. Per persoon een hartje (lekker) en een ster (kan ik maken); een nieuw recept met 4 hartjes komt op de vaste lijst. Tabblad *Gegeten* = eetgeschiedenis. |
| **Boodschappen** | Lijst uit het weekmenu, afgerond op hele verpakkingen. Vink aan wat je al hebt (*Op voorraad*). Per artikel − / + / weg, iets extra toevoegen, totale kosten. *Kopieer weeklijst* zet de lijst klaar om in een nieuwe chat in Claude Desktop (met de AH-koppeling) te plakken; de app laat daarna zien hoe (zie [docs/AH-BESTELLEN.md](docs/AH-BESTELLEN.md)). *Boodschappen zijn binnen* zet alles in de voorraad en bewaart de lijst. |
| **Voorraad** | Wat er in de vriezer, koelkast, la en kast ligt. Wordt bijgewerkt na boodschappen en na *Gekookt*. Restjes (een halve zak spinazie) blijven staan, zodat je de volgende keer minder koopt. |
| **Instellingen** (knop rechtsboven op Week) | Wie koken er (en wie is een kind), aantal personen, vaste kok/vrije dag/voetbal per weekdag, etenstijden, back-up maken en terugzetten. |

## Belangrijk: waar staan de gegevens?

Sinds versie 0.7 deelt het gezin alles via **Supabase** (gratis, EU): wie inlogt ziet op elk apparaat
dezelfde planning, boodschappen en voorraad. Instellen en uitleg: [docs/SUPABASE.md](docs/SUPABASE.md).

- Elk apparaat bewaart ook een kopie in de browser, zodat de app zonder internet werkt.
- Zolang Supabase niet is ingesteld (`js/config.js` leeg) staat alles alleen op het apparaat zelf.
- Met *Instellingen → Back-up maken* krijg je een bestand met alles; bewaar af en toe een back-up.
- De recepten zelf komen uit [`data/recepten.json`](data/recepten.json) in deze repository.

## Documentatie

- [docs/SUPABASE.md](docs/SUPABASE.md) – gedeelde opslag: instellen, inloggen, iemand toevoegen, hervatten na pauze, automatisch wakker houden
- [docs/GITHUB-PAGES.md](docs/GITHUB-PAGES.md) – stap voor stap: de app online zetten en een nieuwe versie uitrollen
- [docs/TESTRONDE.md](docs/TESTRONDE.md) – wat we in de eerste testweek uitproberen
- [docs/ARCHITECTUUR.md](docs/ARCHITECTUUR.md) – hoe de app in elkaar zit, datamodel, regels van het voorstel
- [CHANGELOG.md](CHANGELOG.md) – wat er per versie veranderd is

## Lokaal draaien (voor ontwikkelaars)

Geen installatie of build nodig, alleen een simpele webserver:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```
