# Recepten van Google Drive naar de app

De app leest alleen `data/recepten.json`. De recepten in Google Drive (map *Recepten*, één Google Doc per recept) zijn de plek waar Bas en Inge recepten aanpassen. Er is (nog) geen automatische koppeling: een wijziging in Drive komt pas in de app als iemand hem in `recepten.json` zet.

## Werkwijze

1. Pas het recept aan in de Google Doc in Drive (zoals je gewend bent).
2. Zeg in het Claude-project: **"sync recepten"**.
3. Claude zoekt in de map *Recepten* alle docs die zijn gewijzigd na de laatste sync (zie hieronder), vergelijkt ze met `recepten.json`, zet de verschillen over en opent één pull request met een lijstje wat er veranderd is plus twijfels.
4. Jij merget de pull request. Na een paar minuten staat het in de app (pagina verversen).

## Afspraken voor Claude

- Kijk naar `modifiedTime` van de docs in map *Recepten* (id `1pi1ziWOyQyEHmnr4fMqNmPp1UYGc5ACb`) na de tijd van de laatste sync hieronder. Docs die binnen een minuut na aanmaak zijn gewijzigd, zijn gewoon uploads.
- Een nieuwe doc zonder recept in `recepten.json` = nieuw recept: toevoegen (en id in `/mnt/project-files/recepten/drive-ids.tsv`).
- Neem ingrediënten, hoeveelheden, eenheden, stappen, porties, basis en status over. Alles wat je zelf invult of uitlegt (hoeveelheid zonder getal, dubbelzinnige tekst) gaat in `afgeleid` en wordt in de PR genoemd.
- De app kent alleen `groep` *hoofd* en *kruiden* (kruiden = voorraadkast). Subkopjes uit de doc (salade, saus) gaan in `toelichting`.
- Houd `data/recepten.json` in de repo en `/mnt/project-files/recepten/recepten.json` gelijk; `recepten.csv`/`recepten.md` worden daaruit gemaakt.
- Werk na de sync de tijd hieronder bij.

**Laatste sync:** 2026-12-09 18:45 UTC

## Later

Een sync-knop in de app zelf kan ook, maar dan moet de app met Google inloggen en Drive lezen (Google Cloud-project en toestemmingsscherm). Dat is meer setup dan het nu waard is; de vaste vraag "sync recepten" werkt zonder extra stappen.
