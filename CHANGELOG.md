# Changelog

Alle wijzigingen per versie. Nieuwste bovenaan.

## [0.10.0] – 2026-12-12

Boodschappenlijst beter te controleren voordat hij naar AH gaat (bevindingen Bas en Inge na een paar testweken).

### Toegevoegd
- **data/producten.json**: vaste AH-productkeuze voor 61 ingrediënten (57 met productnummer: het product dat we het vaakst kochten volgens ah.nl *Eerder gekocht*), aangevuld met de AH-facturen van oktober 2026 (alleen productnaam, prijs en verpakking; de facturen zelf staan niet in de repo). Met andere namen voor hetzelfde ingrediënt (rode chilipeper, Spaanse peper, rode lombok → rode peper), omrekening tussen eenheden (tomatenpuree in el/tl/blik → gram) en tips.
- Per regel op de boodschappenlijst: het totaal en per recept hoeveel (bv. *Totaal 15: Oosterse witlof 2 · Rode currypasta 3 · …*) en het AH-product dat we kiezen.
- **Let op**-markering: tip als er veel van iets nodig is (vanaf 4 rode pepers: gebruik in 1 of 2 recepten sambal oelek) Nog geen grens voor dure regels: eerst feedback van Inge.
- Knop **Snelle controle**: alleen de let-op-regels en de regels zonder vast product. Bedoeld voor de laatste controle van Inge.
- Weeklijst voor Claude: nieuw blok *Vast:* met de exacte AH-productnaam; zonder bekende verpakking staat de benodigde hoeveelheid erbij in plaats van een aantal pakken. Claude meldt per zelf gezocht product het productnummer terug, zodat we producten.json kunnen aanvullen.

### Gewijzigd
- Ingrediënten die alleen in enkel-/meervoud of een bijvoeglijk woord verschillen (ui/uien, verse gember/gember, courgette/courgettes) staan nu op één regel. Aanvinkingen en voorraad onder de oude naam blijven gelden.

## [0.9.2] – 2026-12-12

Alleen receptgegevens.

### Gewijzigd
- *Kippenbout met aardappelpartjes en sla*: aangepast naar Inges controle. Geen paprikapoeder meer; kipkruiden van Pit&Pit. Het recept staat nu als compleet in plaats van concept.

### Verwijderd
- *Pasta bloemkool gorgonzola*: het recept was niet terug te vinden en stond alleen als naam in de database (besluit van Bas).

## [0.9.1] – 2026-12-12

Werk uit november (PR 5) bijgewerkt naar de huidige app.

### Toegevoegd
- Recepten *Zelfgemaakte pizza*, *Vegetarische roti met aardappel en snijbonen* en *Massaman curry met kikkererwten, pompoen en rijst*.
- Regel: verse pasta (ravioli, tortellini, verse gnocchi …) wordt alleen voorgesteld als die bij AH 1+1 gratis is. Vul bij de aanbiedingen bijvoorbeeld *verse pasta 1+1* in.

### Vervallen
- De losse biologisch-lijst uit november (knoflook, diepvries spinazie, diepvries sperziebonen …) is niet overgenomen: de biologisch-regel uit v0.8 (docs/AH-BESTELLEN.md) geldt.

## [0.8.2] – 2026-12-09

Wijzigingen die Bas in de Google Drive-recepten had gemaakt, staan nu ook in de app (recepten.json). Alle Drive-docs die na het uploaden zijn aangepast, zijn nagelopen.

### Gewijzigd
- *Broodje hamburger*: 625 g half-om-half voor 5 burgers, toppings (tomaat, ijsbergsla, spek, cheddar), saus en ingelegde uien; eieren en rundergehakt eruit.
- *Snijbonenkorma met gekookt ei*: 5 eieren in plaats van vegetarische kipstukjes, met rijst.
- *Moussaka*: 4 aubergines, groot blikje tomatenpuree, salade erbij (ijsbergsla, paprika, olijven, feta).
- *Geroosterde bloemkool met linzendahl*: 5 personen, naanbrood, boemboe met staafmixer, oven 220 °C.
- *Paella*: saffraan moet gekocht worden (niet meer uit de voorraadkast).
- *Bami*, *Broccoli met pasta en pesto*, *Oosterse witlof*: volledige recepten uit Drive (stonden alleen als naam of half in de app).

### Toegevoegd
- *Bami met vega kipstukjes* (stond alleen in Drive).
- docs/RECEPTEN-SYNC.md: zo komen Drive-wijzigingen voortaan in de app.

## [0.8.1] – 2026-12-09

### Gewijzigd
- *Spaghetti met knoflook, rode pepers en gamba's*: 250 g cherrytomaatjes toegevoegd (hoeveelheid geschat, graag controleren).

### Verwijderd
- *Spaghetti met tomaat en garnalen*: stond zonder ingrediënten in de database.

## [0.8.0] – 2026-12-09

Meer variatie in het weekvoorstel, op verzoek van Bas ("we krijgen vaak dezelfde recepten").

### Toegevoegd
- Vrije tekst op een dag in plaats van een recept, bijvoorbeeld *afhalen* (wens Bas). Tik op de dag, typ de tekst in het zoekveld en kies *"…" als vrije tekst*. Zo'n dag heeft geen ingrediënten, komt niet op de boodschappenlijst en wordt door *Voorstel* overgeslagen. *Leegmaken* haalt de tekst weg.

- Regel voor biologisch in de opdracht van *Kopieer weeklijst* (wens Bas): alles biologisch, behalve groente, fruit, vlees en vis; tomaten, komkommer, varkensvlees en gehakt wel biologisch. Zie docs/AH-BESTELLEN.md.

### Gewijzigd
- Het voorstel kiest niet meer steeds het recept met de hoogste score. De app loot tussen alle recepten die goed genoeg scoren (hoogstens 25 punten onder de beste); een hogere score geeft een grotere kans. Alle regels (weekmix, niet herhalen binnen 2 weken, groente 1x per week, max. 1 nieuw recept) blijven gelden.
- Voetbal weegt minder zwaar: snel recept + 20 (was + 30). Een recept zonder bekende bereidingstijd telt niet meer als langzaam; alleen recepten van meer dan 45 minuten krijgen − 20.
- Bereidingstijd geschat voor de 42 recepten die nog geen tijd hadden (in `data/recepten.json`, vermeld onder *afgeleid*; graag controleren).

### Waarom
Een simulatie van 8 weken liet zien dat maar ongeveer 38 van de 90 hoofdgerechten voorbijkwamen; op voetbaldagen dongen maar zo'n 12 recepten mee (vlees: alleen Ore-are en Kip madras). Na deze versie zijn dat er ongeveer 45 van de 48 vrije avonden in 8 weken, en geen gerecht komt vaker dan om de 3 à 4 weken terug.

## [0.7.1] – 2026-12-09

### Gewijzigd
- Inloggen gaat met een link in de e-mail in plaats van een code. Het gratis Supabase-plan laat de e-mailtekst niet aanpassen, dus een code kon niet. Stap *e-mailtemplates* uit docs/SUPABASE.md is vervallen.

## [0.7.0] – 2026-12-09

Het hele gezin deelt dezelfde gegevens, op verzoek van Bas: plannen op de laptop, koken met de telefoon.

### Toegevoegd
- Gedeelde opslag in Supabase (gratis, EU). Weekmenu, boodschappenlijsten, voorraad, eetgeschiedenis, hartjes en sterren, instellingen en zelf ingevoerde recepten zijn op elk apparaat hetzelfde.
- Inlogscherm met e-mailcode. Alleen e-mailadressen van het gezin hebben toegang (Row Level Security).
- De eerste die inlogt neemt de planning van zijn apparaat mee. Wat op een ander apparaat stond blijft te downloaden via *Instellingen → Gedeelde opslag*.
- De app haalt wijzigingen van anderen op bij openen, bij terugkomen in beeld en elke minuut. Zonder internet werkt hij door en verstuurt hij later.
- Instellen, iemand toevoegen en hervatten na een pauze: docs/SUPABASE.md.

### Gewijzigd
- *Alles wissen* wist bij gedeelde opslag voor het hele gezin (de vraag zegt dat nu).
- Zonder ingevulde js/config.js werkt de app zoals v0.6: alles op het apparaat zelf.

## [0.6.0] – 2026-12-09

De week begint op vrijdag, op verzoek van Bas.

### Gewijzigd
- De week loopt nu van vrijdag tot en met donderdag (was woensdag tot en met dinsdag). Geldt voor het weekmenu, het voorstel, de boodschappenlijst en *Inplannen*.
- Bestaande gegevens worden automatisch omgezet (gegevensversie 3): de eerste dag van de week wordt vrijdag.
- Instelling heet nu *Eerste dag van de week* (was *De week begint op (bezorgdag)*). Je kunt er nog steeds elke dag kiezen.

### Opgelost
- Als de eerste dag van de week verandert, blijven al geplande dagen staan: ze verschijnen in de nieuwe week waar hun datum in valt.

## [Onuitgebracht] – 2026-11-23

### Toegevoegd
- Recept "Romige truffelgnocchi met champignons en spek" (TikTok Bart Smulders), omgerekend naar 5 personen. Receptendatabase nu 109 recepten.

## [Onuitgebracht] – 2026-11-16

### Gewijzigd
- Recept *Macaroni* aangevuld (Bas): 320 g macaroni, 500 g biologisch rundergehakt, 1 courgette, 1 bakje champignons (250 g), 210 g tomatenpuree (groot + klein blikje), kruiden uit eigen voorraad en 5 korte bereidingsstappen. Status nu *compleet*.

## [0.5.0] – 2026-11-10

Boodschappen doorzetten naar AH duidelijker gemaakt.

### Gewijzigd
- *Kopieer weeklijst*: de opdracht voor Claude staat nu bovenaan de gekopieerde lijst. Daardoor is het project "Boodschappen AH" in Claude Desktop niet meer nodig; een gewone nieuwe chat met alleen de koppeling *ah* aan is genoeg.
- Na het kopiëren opent een venster met de stappen: waar je plakt, inloggen bij AH, en dat je zelf afrekent in de AH-app.
- Merkregel: vis in blik altijd van John West, op zonnebloemolie als die variant er is (staat in de opdracht voor Claude, `MERKREGELS` in `js/logic.js`).
- Nieuw document `docs/AH-BESTELLEN.md`: hoe de lijst in het AH-mandje komt, en waarom Claude niet zelf in de browser klikt.

## [0.4.0] – 2026-11-10

Zelf een recept toevoegen, op verzoek van Bas.

### Toegevoegd
- *Recept toevoegen*: knop + bij Recepten, en een knop onder de zoekresultaten als een recept er niet bij staat (de naam die je zocht staat al ingevuld). Ook in het venster van een dag: het nieuwe recept wordt dan meteen op die dag ingepland.
- Invoer: naam, vis/vlees/vega, basis, voor hoeveel personen, kooktijd, ingrediënten (één per regel, bijv. *400 g kipfilet* of *2 tenen knoflook, fijngesneden*), bereiding (één stap per regel) en bron. De app laat zien hoe hij de ingrediënten leest; tik een ingrediënt aan om *uit de kast* aan of uit te zetten.
- De app maakt er hetzelfde uniforme formaat van als de receptendatabase (dieet, basis, ingrediënten met hoeveelheid en eenheid, stappen, status *concept*, open vragen voor wat nog ontbreekt). Een nieuw recept telt als *Nieuw* tot het 4 hartjes heeft.
- Alle recepten uit Notion staan nu in de database (72 recepten). Nieuw: kikkererwtensalade met feta, aardappelgratin, pizzadeeg, kaasbroodjes, paté en croûte en Thaise groene currypasta.
- Nieuw veld `soort` per recept: hoofdgerecht, bijgerecht, basisrecept, snack of feestgerecht. Het weekvoorstel kiest alleen hoofdgerechten. Filter *Bijgerecht, snack, basis* bij Recepten.
- Eigen recepten hebben het label *eigen* en kunnen worden aangepast, verwijderd en *doorgegeven*: dat kopieert een korte tekst om in de chat met Claude te plakken, die het recept in `data/recepten.json` zet zodat het op alle telefoons komt.

### Gewijzigd
- `data/recepten.json` gelijkgetrokken met de receptendatabase in de projectbestanden (samengevoegde *Geroosterde bloemkool met linzendahl*, 31 okt).

### Bekende beperkingen
- Een zelf toegevoegd recept staat tot het doorgeven alleen op het apparaat waarop je het invoerde.
- Een foto van een recept omzetten kan nog niet; dat komt in versie 1.0 (zie backlog).

## [0.3.0] – 2026-11-10

Voorstel verbeterd op verzoek van Bas.

### Toegevoegd
- Knop *Ander voorstel (nog …)* bij een dag: geeft een ander gerecht voor alleen die dag.
- Elke groente hoogstens één keer per week (bijv. niet twee keer bloemkool). Uitgezonderd: paprika, champignon, ui, knoflook, tomaat, courgette en wortel.
- Per dag hoogstens 5 verschillende voorstellen (ook via leegmaken en opnieuw *Voorstel*). Daarna meldt de app dat je zelf een recept zoekt.

### Gewijzigd
- Geen gerechten voorstellen die in de afgelopen twee weken gegeten zijn of op het menu stonden (was: alleen vorige week, en dat was een strafpunt in plaats van een harde regel). Vrijdag kippenbout blijft vast.
- Na leegmaken en opnieuw *Voorstel* kwam vaak hetzelfde gerecht terug. Nu komt er elke keer een ander gerecht.

## [0.2.0] – 2026-10-30

Feedback van Inge verwerkt.

### Toegevoegd
- Weekmix in het voorstel: 1× vis, 3× vlees, 3× vega (instelbaar); de stand staat onder het weekmenu.
- Vast gerecht per dag; vrijdag staat vast *Kippenbout met aardappelpartjes en sla* (nieuw recept, hoeveelheden nog controleren).
- Voorstel kiest geen recept dat vorige week ook op het menu stond, geeft punten voor seizoensgroente en hoogstens één nieuw recept per week.
- Recept van vandaag: *Begin met koken om …* groot in beeld (etenstijd min bereidingstijd).
- Bij voetbal volgt de etenstijd uit de tijd in de agenda min een half uur eten (instelbaar).
- Nieuwe recepten: teller met hartjes; bij 4 hartjes hoort het recept bij de vaste lijst.
- Vaste boodschappen met eigen frequentie (bijv. melk elke week, wc-papier elke 4 weken), in te stellen bij Instellingen.
- Voorraad: knop *Klopt* om bij te houden wanneer de voorraad is nagekeken.

### Gewijzigd
- De week loopt van woensdag (bezorgdag) tot en met dinsdag; plannen op dinsdag.
- Aanbiedingen: alle producten van AH, niet alleen groente.
- Voorraadplekken: vriezer, koelkast, kasten en garage (drank). De la is samengevoegd met de kasten.
- Recepten worden niet meer in de app bewerkt; `data/recepten.json` is de receptendatabase en gaat altijd voor.

### Verwijderd
- Scherm *Recept bewerken* en *Nieuw recept*.

## [0.1.0] – 2026-10-28

Eerste versie (MVP) voor de testweek met het gezin.

### Toegevoegd
- Weekmenu met recept van vandaag, kok per dag, voetbal en vrije dagen; bladeren door weken.
- *Voorstel*: vult lege dagen met recepten die lang niet gegeten zijn, met groente in de aanbieding, snel bij voetbal en eenvoudig als een kind kookt.
- Receptenlijst (56 recepten uit `data/recepten.json`) met zoeken en filters; recept bekijken, bewerken, nieuw maken, verwijderen.
- Per recept: frequentie ("niet vaker dan eens per … weken"), snel, kinderen kunnen het, nieuw; per ingrediënt AH-productnummer, verpakkingsgrootte en prijs.
- Boodschappenlijst uit het weekmenu: optellen over recepten, aftrekken van voorraad, afronden op verpakkingen, restje tonen, op voorraad aanvinken, − / + / weg per artikel, extra artikelen, totale kosten (idee van Maup).
- *Kopieer weeklijst*: korte lijst om in Claude Desktop (project "Boodschappen AH") te plakken: per regel AH-productnummer, aantal en naam; artikelen zonder productnummer apart onder *Zoeken*. Zo kort mogelijk om tokens te sparen.
- *Boodschappen zijn binnen*: zet gekochte artikelen in de voorraad en bewaart de lijst (*Opgeslagen lijsten*).
- Voorraad per plek (vriezer, koelkast, la, kast) met − / +; *Gekookt* boekt gebruikte ingrediënten af en zet het recept in de eetgeschiedenis.
- Instellingen: koks, vaste week, etenstijden, back-up maken/terugzetten, alles wissen.
- Documentatie: README, architectuur, GitHub Pages-stappenplan, testronde.
- Recepten uit Notion: 8 recepten aangevuld en 10 toegevoegd (66 in totaal), met ingrediënten, hoeveelheden en stappen.
- Omrekenen naar het aantal personen (Instellingen, standaard 5) in recept, boodschappenlijst en voorraad.
- Hartje (vind ik lekker) en ster (kan ik zelf maken) per persoon bij elk recept. Het voorstel kiest voor een kokend kind liefst een recept met zijn of haar ster; filter *Kinderen kunnen het*.
- Aangevulde recepten in `data/recepten.json` komen ook binnen op apparaten die de app al gebruiken, behalve recepten die in de app zijn bewerkt.
- Vaste week uit de agenda Gezin: ma Bas, di Pien, wo Maup, do Inge koken; voetbal ma t/m do (Koob ma/wo 18:30, Maup di 17:30 en do 18:30).
- Gezin van vijf in de standaardinstellingen: Bas, Inge, Pien en Maup koken; Koob kookt niet, maar geeft wel hartjes en sterren (instelling *kookt* per persoon).

### Bekende beperkingen
- Gegevens staan per apparaat (nog geen gedeelde database).
- Agenda "Gezin" en AH-aanbiedingen worden nog niet automatisch gelezen; vul ze met de hand in.
- 18 van de 66 recepten hebben ingrediënten; de andere moeten nog worden aangevuld.
