# QA-rapport statiegeld-app (T8, SS-13)

Datum: 12 nov 2026. Prototype: alleen frontend, verzonnen data, Nederlandse UI. Review en tests door de QA-agent (T8), met de resultaten van de integratie-agent (T7) als basis.

## 1. Wat is getest en hoe

### Eerder getest door de integratie-agent (T7)
Door mij niet opnieuw uitgevoerd, overgenomen uit het T7-verslag:

- Alle 12 routes renderen zonder consolefouten en zonder horizontaal scrollen op ca. 390 px.
- Hoofdflow van Home tot donatie klopt met saldo en statistieken.
- Herladen op `/inleveren/klaar` schrijft niet dubbel bij.
- Kaart met 8 markers, sheet, review, filters.
- Uitbetalen en doneren boven het saldo worden geweigerd.
- Spaardoel, beloningen, chatbot en Demo resetten werken.
- Manifest geldig, service worker actief, offline starten van `/saldo` en `/kaart` uit de cache.

### In de browser gezien door T8
Methode: `bun run dev` op poort 5173 in Chrome. Het venster is 500 px breed, dus de app draaide in een same-origin iframe van 390 px breed en 729 px hoog (niet 844 px). Er is geen service worker actief (dev-server). Gecontroleerd met scripts in de pagina en schermafbeeldingen.

| Onderdeel | Resultaat |
|---|---|
| Klaar tijdens het tellen (T7-bug a) | Twee runs (klik bij 4 getelde verpakkingen; klik na een weigering): bijschrijving, aantal, punten en geweigerde lijst kloppen met wat op dat moment geteld was. Er is precies 1 transactie bijgekomen. Zie 3, regel 1. |
| Ruimte onder de content (b) | Gemeten op Koppelen en de Spaardoel-verwijderbevestiging (iframe 600 px hoog, zodat de pagina overloopt): onderkant van `<main>` valt samen met de bovenkant van de nav, de laatste knop eindigt na scrollen 24 px boven de nav. Schermafbeelding van Koppelen bekeken. |
| Filter Rustig (c) | 2 locaties (beide werkend en rustig), kaart toont 2 locatiemarkers. Werkt: 5. Alles: 8. |
| Reviewformulier (d) | Lege submit geeft 3 fouten. Elke fout verdwijnt zodra het veld geldig wordt. Een te korte tekst blijft fout. Bij een nieuwe ongeldige submit komt de fout terug. |
| Chatbot (e) | "Waarom wordt mijn blikje geweigerd?" geeft in de UI het weiger-antwoord. |
| Demo resetten | Saldo € 3,40, 430 punten, 86 verpakkingen, 5 transacties, spaardoel teruggezet. `/inleveren/klaar` en `/inleveren/bezig` sturen daarna door naar Koppelen (inlever-sessie gewist). |
| 11 paden (10 routes + 404), per pagina | Eén h1, geen overgeslagen kopniveaus, geen knop of link zonder naam, alle invoervelden met label, geen horizontale overloop, documenttitel per route. Aanraakdoelen onder 44 px: alleen de Leaflet-bronvermelding. |
| Kaart | Zoomknoppen 44 × 44 px, locatiemarkers 44 × 44 px. |
| Beloningen | Kopniveaus h1 > h2 op alle drie de tabs. |

### Alleen in code gecontroleerd
- Correctheid: saldo kan niet onder nul (`validateAmount` in de store en `checkAmount` in de UI); bedragen worden afgerond op centen (`roundCents` bij elke berekening); `addDeposit` wordt alleen aangeroepen vanuit `finish()`, dat de fase eerst synchroon op `done` zet; timers in Koppelen en Inleveren worden in de cleanup opgeruimd; routes en links gebruiken `ROUTES`.
- Toegankelijkheid: contrast (berekend uit de tokens, niet gemeten in de browser), focus-stijl, Sheet (focus, Escape, focusval), live-regio's, `lang="nl"`, `prefers-reduced-motion`, tabs op Beloningen (pijltjestoetsen).
- Toetsenbordnavigatie is niet in de browser doorlopen.

## 2. Niet getest

- Echt toestel en echt 390 × 844-viewport (getest op 390 × 729 in een iframe).
- Installatieprompt in Chrome.
- Kaarttegels koud offline.
- Schermlezer (VoiceOver, TalkBack). Of de toasts en live-regio's echt worden voorgelezen is onbekend.
- Productiebuild met service worker door T8 (alleen `bun run build` gedraaid).
- Geautomatiseerde toegankelijkheidsscan (axe-core, Lighthouse).
- De schermafbeeldingen per stap van scenario 1 (bouwplan T8) zijn niet in de repo opgeslagen.

## 3. Gevonden problemen

| # | Wat | Ernst | Status | Bestand |
|---|---|---|---|---|
| 1 | "Klaar" tijdens het tellen zou het vooraf bepaalde eindtotaal geven (T7: 4 getelde verpakkingen gaf 9 en € 1,35). Niet te reproduceren: `finish()` gebruikt het tot dan toe geteld aantal, ook in de browser. Mogelijke verklaring (niet bevestigd): de teller liep door tijdens het tijdsverschil tussen schermafbeelding en klik (5 tikken van 400 ms is 2 s). Code niet gewijzigd. | midden | niet reproduceerbaar | `src/features/deposit/depositSession.ts`, `DepositPage.tsx` |
| 2 | Onderste knoppen vielen deels achter de sticky bottom nav tot je scrolde (Koppelen, Spaardoel verwijderen). Oorzaak: de nav was `sticky` in een venster dat scrolde, dus de nav lag over de content. Nu scrolt alleen `<main>` binnen een schermvullend kader en staat de nav eronder. | midden | opgelost | `src/app/AppShell.tsx` |
| 3 | Filter "Rustig" toonde ook defecte en volle automaten. | midden | opgelost | `src/features/map/MapPage.tsx` |
| 4 | Validatiefouten in het reviewformulier verdwenen pas bij een nieuwe submit. | laag | opgelost | `src/features/map/LocationSheet.tsx` |
| 5 | Chatbot koos bij gelijke score het eerste item: "Waarom wordt mijn blikje geweigerd?" gaf het bedrag-antwoord. Ook de snelkeuzechip "Waarom wordt mijn blikje of fles geweigerd?" gaf het bedrag-antwoord (gevonden met een tijdelijk script, daarna verwijderd). Opgelost met een lengtebonus op treffers (bij gelijk aantal wint het specifiekere keyword) en de keywords `blikje` en `fles` bij het weiger-item. | midden | opgelost | `src/features/help/matchFaq.ts`, `src/data/faq.ts` |
| 6 | "Demo resetten" wiste de inlever-sessie in `sessionStorage` niet; na een reset bleef de vorige uitslag op `/inleveren/klaar` bereikbaar. | laag | opgelost | `src/features/help/HelpPage.tsx` |
| 7 | Chip "Werkt" (en Rustig, Geverifieerd, Ingewisseld): contrast 4,49:1 op wit (4,23:1 op de paginakleur), onder 4,5:1 (WCAG 1.4.3). Achtergrond lichter gemaakt (8 % in plaats van 15 %): 4,85:1 op wit. | laag | opgelost | `src/components/ui/Chip.tsx` |
| 8 | Elke pagina had dezelfde documenttitel "Statiegeld" (WCAG 2.4.2). Nu "<pagina> - Statiegeld". | laag | opgelost | `src/app/AppShell.tsx` |
| 9 | Beloningen: kopniveau sprong van h1 naar h3 (WCAG 1.3.1). Nu h2. | laag | opgelost | `src/features/rewards/RewardList.tsx` |
| 10 | Zoomknoppen van de kaart waren 30 × 30 px (projectregel: 44 px). | laag | opgelost | `src/styles/index.css` |
| 11 | Randen van invoervelden hebben 1,32:1 contrast met de achtergrond (WCAG 1.4.11 vraagt 3:1). Ontwerpkeuze, daarom niet aangepast. | midden | open | `TextField.tsx`, `AmountField.tsx`, `LocationSheet.tsx`, `HelpPage.tsx` |
| 12 | Velden met `outline-none` (bedrag, naam spaardoel) tonen focus alleen als randkleur, niet met de globale focusring. | laag | open | `AmountField.tsx`, `TextField.tsx` |
| 13 | Bij een routewissel krijgt de schermlezer geen melding en gaat de focus niet naar de nieuwe pagina. Na "Spaardoel verwijderen" verdwijnt de knop en valt de focus terug op het begin van de pagina. | midden | open | `AppShell.tsx`, `GoalPage.tsx` |
| 14 | Leaflet-bronvermelding (links van 14 px hoog) is kleiner dan 44 px. | laag | open | Leaflet |
| 15 | Chatbot kent geen woordstammen: "Hoe doneer ik?" geeft het inlever-antwoord (keyword `doneren` past niet op `doneer`). | laag | open | `src/features/help/matchFaq.ts`, `src/data/faq.ts` |
| 16 | "Jij bent hier"-marker valt samen met een locatiemarker (T7, alleen genoteerd). | laag | open | `src/features/map/MapPage.tsx` |
| 17 | Geen knop om een inlevering te annuleren (T7, alleen genoteerd). | midden | open | `src/features/deposit/DepositPage.tsx` |
| 18 | JS-bundel is 509,93 kB (155,83 kB gzip), boven de 500 kB-waarschuwing van Vite (T7, alleen genoteerd). | laag | open | `vite.config.ts`, routes |
| 19 | Service worker kan na een update een oude versie tonen tot herladen (T7, alleen genoteerd). | laag | open | `vite.config.ts` |

## 4. Verbeterpunten voor de volgende versie

Geordend op prioriteit.

1. Inleveren annuleren, en vragen om bevestiging bij verlaten van `/inleveren/bezig` (nu blijft de sessie in `sessionStorage` staan).
2. Testen op een echt toestel (390 × 844 en kleiner), met schermlezer en toetsenbord-only. Ook de installatieprompt en koud offline starten met kaarttegels. Een axe-core- of Lighthouse-scan toevoegen.
3. Focus en aankondiging bij routewissel (focus naar h1 of een live-regio met de paginatitel) en een logische focusplek na het verwijderen van het spaardoel.
4. Contrast van invoerranden verhogen tot 3:1 en overal een zichtbare focusring op velden (punt 11 en 12).
5. Update-melding voor de service worker ("Nieuwe versie beschikbaar, herladen") in plaats van stil de oude versie tonen.
6. Onderscheid tussen "jij bent hier" en locatiemarkers (andere vorm, label of een eigen kaartlaag).
7. Bundel splitsen: routes lazy laden en Leaflet in een eigen chunk, zodat de eerste lading kleiner wordt.
8. Chatbot verbeteren: woordstammen of synoniemen, een testlijst met vragen en verwachte antwoorden, en een betere fallback. Het blijft een keyword-matcher, geen AI.
9. Geautomatiseerde tests voor de saldo-regels (nooit onder nul, centen, één bijschrijving) en de hoofdflow. Het bouwplan sluit unit tests nu uit.
10. Bij uitbreiding van de opgeslagen data: een migratie in `persist` (nu `version: 1` zonder migratie) zodat een oude `localStorage` niet breekt.
11. Reclame (gesponsorde kaart) toetsen bij echte gebruikers. De voorbeeldinterviews zijn fictief.
12. Kleine tekst in de nav (12 px) en de bronvermelding op de kaart groter maken.

## 5. Definition of done (hoofdstuk 10)

| Regel | Status | Toelichting |
|---|---|---|
| Hoofdflow van Lotte werkt van begin tot eind met werkende navigatie | gehaald | T7 liep Home tot donatie door. T8 liep Koppelen, Inleveren en Klaar door in de browser met een juiste bijschrijving. |
| Alle pagina's uit hoofdstuk 4 bestaan en zijn bereikbaar | gehaald | T7: 12 routes zonder fouten. T8 laadde 10 routes en de 404-pagina opnieuw, alle met één h1 en zonder overloop. |
| De app is installeerbaar als PWA en start offline op | deels | Manifest, service worker en offline start van `/saldo` en `/kaart` zijn door T7 gezien. De installatieprompt en koude kaarttegels offline zijn niet getest. |
| Data blijft bewaard na herladen en "Demo resetten" zet alles terug | gehaald | Opgeslagen saldo bleef staan na het herladen van de pagina. Reset zet saldo, punten, verpakkingen, transacties en spaardoel terug en wist nu ook de inlever-sessie. |
| Het prototype is getest en de verbeterpunten zijn vastgelegd in `QA-rapport.md` | deels | Dit rapport bestaat en is eerlijk over wat niet is getest (geen echt toestel, geen schermlezer, geen axe-scan, geen schermafbeeldingen in de repo). |
| Klaar om te presenteren bij oplevermoment 2 in sprint 6 (taak 6.5) | deels | De hoofdflow werkt en de bekende fouten zijn opgelost. Er is nog geen test op een echt toestel en punt 17 (geen annuleerknop) en punten 11 en 13 staan open. |
