# DESIGN.md — Statiegeld (redesign v2, "clean")

Dit document is leidend voor het uiterlijk. Het vervangt hoofdstuk 6 van het oude bouwplan. De functionaliteit verandert niet: alle routes, store-acties en flows blijven werken zoals ze zijn.

## 1. Richting

Licht, wit en rustig, zoals een systeem-app op iOS. **Kleurstrategie: restrained.** Neutrale vlakken plus één accent (groen) voor de hoofdactie en voor "werkt". Blauw is alleen nog informatief (jouw positie op de kaart, info-chips). Geen donkere balk bovenaan, geen gekleurde koppen, geen randen om vlakken.

Scène: Lotte staat met een volle tas en haar telefoon in één hand buiten bij de supermarkt, in daglicht. Daarom: licht thema, grote tekst, grote doelen onderin het scherm.

## 2. Tokens

De tokennamen blijven gelijk (bestaande classes blijven werken); de waarden veranderen. Nieuw zijn `fill`, `fill-2` en de schaduwen.

| Token | Waarde | Gebruik |
|---|---|---|
| `--color-bg` | `#ffffff` | pagina-achtergrond |
| `--color-surface` | `#ffffff` | zwevende vlakken (nav, sheet, kaartknoppen) |
| `--color-fill` | `#f3f5f6` | gegroepeerde vlakken, invoervelden, inactieve chips |
| `--color-fill-2` | `#e9edef` | ingedrukte staat, voortgangsbalk-spoor |
| `--color-ink` | `#111a1f` | tekst en koppen |
| `--color-muted` | `#5b6770` | secundaire tekst (5,9:1 op wit, 5,4:1 op fill) |
| `--color-line` | `#e4e8eb` | haarlijnen tussen rijen |
| `--color-accent` | `#2e9e6b` | hoofdactie (vulling), "werkt"-marker |
| `--color-accent-700` | `#1f7a52` | groene tekst en iconen op wit, actieve nav |
| `--color-accent-800` | `#19634a` | tekst op de lichtgroene chip (op `fill` haalt accent-700 maar 4,3:1) |
| `--color-primary` | `#0f4a66` | alleen nog: info-accenten |
| `--color-primary-600` | `#0f5f85` | links in lopende tekst, "jij bent hier" |
| `--color-warn` / `-700` | `#e0a526` / `#7a5200` | "vol", "druk" |
| `--color-danger` / `-700` | `#d9534f` / `#b03a37` | "defect", fouten |
| `--radius-card` | `20px` | gegroepeerde vlakken en sheets |
| `--radius-button` | `9999px` | knoppen zijn pillen |
| `--shadow-float` | `0 8px 30px rgb(17 26 31 / 0.12), 0 1px 3px rgb(17 26 31 / 0.08)` | alleen zwevende elementen |
| `--shadow-pin` | `0 2px 6px rgb(17 26 31 / 0.3)` | kaartmarkers |

Regels:
- Wit op `accent` haalt 3,4:1. Gebruik het alleen met tekst ≥ 17 px vet (hoofdknop) of met een icoon. Kleine groene tekst gebruikt `accent-700`.
- **Schaduw alleen op wat zweeft:** navigatiebalk, kaartknoppen, sheet, toast. Vlakken in de pagina hebben geen schaduw en geen rand, alleen de `fill`-achtergrond.
- **Invoervelden:** `fill`-achtergrond, geen rand, radius 14 px, hoogte 52 px. Focus: ring van 2 px in `accent-700` (zichtbaar, 3:1). Fout: ring in `danger-700` plus tekst.

## 3. Typografie

Systeemfont: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif`. Vaste schaal:

| Rol | Grootte / gewicht |
|---|---|
| Grote titel (hoofdpagina's) | 32 px / 700, letter-spacing −0,02em |
| Titel in bovenbalk (subpagina's) | 17 px / 600 |
| Sectiekop (h2) | 20 px / 700, −0,01em |
| Body | 17 px / 400, regelhoogte 1,45 |
| Secundair | 15 px / 400, `muted` |
| Bijschrift | 13 px / 500, `muted` |
| Saldo-cijfer | 44 px / 700, −0,02em, `tabular-nums` |

Geen hoofdletter-labels met letterspatiëring boven secties. Sectiekoppen zijn gewone h2's.

## 4. Vormen en componenten

- **Knoppen:** pilvorm, hoogte 52 px (`lg` 56 px). `accent`: groene vulling, wit, 17 px vet (de ene hoofdactie per scherm). `primary`: `ink`-vulling met witte tekst (secundaire stevige actie). `secondary`: `fill`-achtergrond met `ink`-tekst. `ghost`: alleen tekst in `accent-700`. Ingedrukt: iets donkerder plus `scale(0.98)`.
- **Groep (was Card):** `fill`-achtergrond, radius 20 px, padding 16 px, geen rand, geen schaduw. Nooit een groep in een groep.
- **Lijstrijen:** in een groep, gescheiden door een haarlijn (`line`) die links inspringt tot de tekst. Rij minimaal 56 px hoog. Navigerende rijen eindigen met een chevron.
- **Chips:** pil, 28 px hoog, 13 px / 600. Altijd icoon plus tekst voor status. Tinten: lichte achtergrond (kleur op 12–20%) met de `-700`-tekstkleur (groen: `-800`, zodat het ook op `fill` 4,5:1 haalt).
- **Knoppen binnen een groep:** `secondary` (fill) is daar onzichtbaar; gebruik de witte variant `surface`. Compacte actie in een rij of naast een veld: `size="sm"` (44 px).
- **Segmentbesturing (tabs):** spoor `fill`, actief segment `ink` met witte tekst (zelfde taal als de kaartfilters), geen schaduw.
- **Keuzerij met radio** (bv. goed doel): gekozen = groene tint op de rij plus een gevulde groene cirkel met vinkje; niet gekozen = lege cirkel met 2 px ring in `muted` (de witte cirkel op `fill` was onzichtbaar).
- **Voortgangsbalk:** 8 px hoog, spoor `fill-2`, vulling `accent`, volledig rond.
- **Sheet:** wit, bovenhoeken 24 px, greep (36 × 5 px, `fill-2`) bovenaan, `shadow-float`, backdrop `rgb(17 26 31 / 0.3)`.
- **Toast:** donkere pil (`ink`, witte tekst) onderin, boven de navigatiebalk.
- **Lege staat:** icoon in een cirkel van `fill`, korte titel, één zin, één actie.

## 5. Indeling en navigatie

De app blijft een kolom van maximaal 430 px, gecentreerd op desktop (zonder zijranden; op desktop mag de achtergrond buiten de kolom `fill` zijn).

Drie paginatypen, bepaald in `ROUTE_META` met een veld `layout`:

| `layout` | Routes | Bovenkant |
|---|---|---|
| `root` | Home, Saldo, Beloningen | Geen balk. Grote titel (h1, 32 px) bovenaan de inhoud, met rechts een ronde hulpknop (44 px, `fill`). |
| `sub` | Doneren, Uitbetalen, Spaardoel, Statistieken, Hulp, Inleveren-stappen | Transparante bovenbalk van 52 px: links een ronde terugknop (chevron, 44 px, `fill`), gecentreerde titel (h1, 17 px / 600). |
| `immersive` | Kaart | Geen balk en geen padding. De inhoud vult het hele scherm, ook achter de navigatiebalk. De h1 is visueel verborgen. |

**Zwevende navigatiebalk:** pil van 64 px hoog, 12 px van de zijkanten en `max(12px, safe-area)` van de onderkant, wit op 88% met `backdrop-filter: blur(20px)` (functioneel: de kaart en inhoud lopen eronder door), `shadow-float`. Vier items (Home, Kaart, Saldo, Beloningen) met icoon en label van 11 px; actief in `accent-700`, inactief in `muted`. In het midden de groene ronde knop "Inleveren" (56 px), die niet meer boven de balk uitsteekt.

Scrollende pagina's krijgen onderaan ruimte van `nav-hoogte + 40px`, zodat niets achter de balk blijft hangen. De inhoud mag onder de balk door scrollen.

Paginamarge 20 px. Ritme: 32 px tussen secties, 12 px binnen een sectie.

## 6. Kaart (immersive)

- Kaart over het hele scherm. Tegels: standaard OpenStreetMap (attributie "© OpenStreetMap") met een rustig CSS-filter (`saturate(0.2) contrast(0.88) brightness(1.08)` op `.leaflet-tile-pane`); CARTO Voyager vraagt een API-sleutel en staat als uitgecommentarieerde optie in `MapPage.tsx`. Geen standaard zoomknoppen.
- **Markers:** cirkel van 36 px in de statuskleur met wit icoon (vinkje, kruis, uitroepteken), witte rand van 3 px, `shadow-pin`. Aanraakdoel 44 px. Geselecteerd: 44 px. "Jij bent hier": blauwe stip (16 px, witte rand) met een lichte blauwe halo, altijd boven de andere markers.
- **Boven:** zwevende filterpillen (Alles, Werkt, Rustig) op wit met `shadow-float`, onder de safe-area. Actief: `ink`-vulling met witte tekst.
- **Rechts:** kolom met ronde zwevende knoppen (48 px, wit, `shadow-float`): "Mijn locatie" (centreert op de gebruiker).
- **Knop "Dichtstbijzijnde":** zwevende pil met icoon en tekst, net boven het paneel. Vliegt naar de dichtstbijzijnde werkende automaat, selecteert die en toont hem in het paneel.
- **Paneel onderaan** (boven de navigatiebalk, wit, bovenhoeken 24 px, greep, `shadow-float`), twee standen:
  - *Ingeklapt:* greep, "5 automaten in de buurt" en de geselecteerde of dichtstbijzijnde automaat als één rij (naam, afstand, status- en druktechip) met de knop "Hier inleveren".
  - *Uitgeklapt* (ca. 60% van het scherm): de volledige lijst, gesorteerd op afstand, scrollbaar.
  - Wisselen met een tik op de greep (knop met `aria-expanded`); slepen is optioneel.
- Tik op een marker of rij selecteert de locatie, centreert de kaart en toont de rij in het paneel. "Details" opent de bestaande `LocationSheet` (reviews, openingstijden, review schrijven) in de nieuwe stijl.

## 7. Beweging

150–220 ms, ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`). Alleen voor toestand: sheet en paneel schuiven, knop drukt in, de kaart vliegt naar een locatie. Geen intro-animaties bij het laden. Alles respecteert `prefers-reduced-motion` (dan direct, zonder vliegen).

## 8. Niet doen

- Geen donkere of gekleurde bovenbalk.
- Geen randen om vlakken, geen geneste groepen, geen schaduw op niet-zwevende vlakken.
- Geen verlopen, geen gekleurde zijstrepen, geen blur behalve op de navigatiebalk.
- Geen tweede accentkleur voor decoratie.
- Geen nieuwe dependencies.
