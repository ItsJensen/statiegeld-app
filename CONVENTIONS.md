# Conventies voor feature-agents

Lees dit bestand in plaats van de hele repo te doorzoeken. UI-teksten in het Nederlands, code, bestandsnamen en variabelen in het Engels. Geen extra dependencies, geen unit tests.

## Regels

- Wijzig alleen bestanden in je eigen map `src/features/<naam>/`. Gedeeld (alleen lezen): `src/app/`, `src/components/ui/`, `src/data/`, `src/store/`, `src/types/`, `src/styles/`, `src/lib/`. Mist er iets, meld het in je eindrapport en los het lokaal op in je eigen map.
- Je pagina is een bestaand bestand met een **default export** (bv. `src/features/map/MapPage.tsx`). Vervang de inhoud, behoud bestandsnaam en default export. Extra bestanden (bv. `LocationSheet.tsx`) mag je in je eigen map maken.
- Imports: `import type { ... } from '../../types'` (`verbatimModuleSyntax` staat aan, dus `import type` voor types). Geen enums of parameter properties (`erasableSyntaxOnly`).
- `bun run build` moet slagen (TypeScript strict, ongebruikte variabelen zijn een fout).

## Layout en shell

Leidend voor het uiterlijk: `DESIGN.md` (tokens, typografie, componenten, indeling). Lees dat eerst.

`AppShell` bepaalt per route een van drie **layouts** (veld `layout` in `ROUTE_META`, `src/app/routes.ts`):

| `layout` | Routes | Wat de shell doet |
|---|---|---|
| `root` | Home, Saldo, Beloningen | Geen balk. Grote titel (h1, 32 px) bovenaan de scrollende inhoud met rechts een ronde hulpknop. |
| `sub` | Koppelen, Inleveren, Bijgeschreven, Doneren, Uitbetalen, Spaardoel, Statistieken, Hulp, 404 | Transparante balk van 52 px: ronde terugknop (uit `ROUTE_META[..].back`) en gecentreerde titel (h1, 17 px). |
| `immersive` | Kaart | Geen balk en geen padding. `<main>` is `absolute inset-0`; de inhoud vult het hele scherm, ook achter de navigatiebalk. De h1 is `sr-only`. Je pagina moet zelf `h-full` zijn (en mag zelf `absolute inset-0` kiezen). |

De **titel (h1) komt van de shell**: geen eigen h1 in je pagina (wel h2's via `SectionTitle`/`PageHeader`). `<main>` heeft bij `root` en `sub` al `px-5` (paginamarge 20 px) en onderaan `padding-bottom: calc(var(--nav-h) + 40px)`; je pagina levert alleen de inhoud, bv. `<div className="flex flex-col gap-8">` (32 px tussen secties, 12 px binnen een sectie). De inhoud scrolt onder de zwevende navigatiebalk door. Max-breedte 430 px; buiten de kolom is de achtergrond op desktop `fill`.

**Zwevende navigatiebalk:** pil van 64 px, `absolute` onderin de 430px-kolom (12 px van de zijkanten, `max(12px, safe-area)` van de onderkant), wit 88% met blur en `shadow-float`. Midden: groene Inleveren-knop van 56 px.

**`--nav-h`** (`tokens.css`) is de totale hoogte die de balk inneemt vanaf de onderkant van het scherm (64 px + afstand tot de onderkant, safe-area inbegrepen). Zet een element dat direct boven de balk hoort (kaartpaneel, zwevende knop, sticky actiebalk) op `bottom-[calc(var(--nav-h)+12px)]` (immersive of `fixed`/`absolute` in de kolom) of, in een scrollende pagina, `sticky bottom-[calc(var(--nav-h)+12px)]`. Ook beschikbaar: `--nav-bar-h` (64 px) en `--nav-gap` (afstand onder de balk).

**Z-index-schaal** (variabelen in `tokens.css`, Tailwind: `z-(--z-nav)`):

| Variabele | Waarde | Voor |
|---|---|---|
| (Leaflet-container) | 0 | de kaart zelf; geef het kaartelement een expliciete hoogte (`h-full`) |
| `--z-float` | 10 | zwevende elementen in een pagina (kaartknoppen, filterpillen, kaartpaneel) |
| `--z-nav` | 30 | navigatiebalk |
| `--z-sheet-backdrop` | 40 | donkere laag achter een sheet |
| `--z-sheet` | 50 | sheet |
| `--z-toast` | 60 | toast (staat boven de nav, `--nav-h` + 12 px van de onderkant) |

Zo herstyle je een pagina (checklist):
1. Geen eigen h1 en geen eigen paginamarge of onderpadding; de shell levert titel, `px-5` en ruimte onder de nav.
2. Opbouw met **groepen en lijstrijen**: `<Group>` met `<ListRow>`'s (`padded={false}`) voor lijsten, `<Group>` met padding voor losse blokken. Nooit een Group in een Group.
3. Sectiekoppen zijn gewone h2's: `<SectionTitle>`. Geen hoofdletter-labels met letterspatiëring.
4. **Eén accentknop per scherm** (`<Button variant="accent">`); de rest `secondary`, `primary` (zwart) of `ghost`.
5. Invoervelden: `className={inputClassName}` (of `textareaClassName`), fout via `aria-invalid` plus tekst; label als `<label>` erboven (15 px, 600).
6. Geen randen en geen schaduw op vlakken (alleen `fill`). Schaduw (`shadow-float`) alleen op wat zweeft.
7. Saldo-cijfer met `<BigNumber>`. Icoon-knoppen met `<IconButton aria-label=...>`.
8. Blauw (`primary`) is alleen informatief; groene tekst op wit is `accent-700`.

Paden: gebruik `ROUTES` uit `src/app/routes.ts`:

```ts
import { ROUTES, connectPath } from '../../app/routes';
// ROUTES.home '/', map '/kaart', connect '/inleveren/koppelen', deposit '/inleveren/bezig',
// depositDone '/inleveren/klaar', wallet '/saldo', donate '/saldo/doneren', payout '/saldo/uitbetalen',
// goal '/saldo/spaardoel', stats '/statistieken', rewards '/beloningen', help '/hulp'
connectPath('loc-oudegracht'); // '/inleveren/koppelen?loc=loc-oudegracht'  (connectPath() zonder id = '/inleveren/koppelen')
```

## Design tokens en Tailwind

Tokens staan in `src/styles/tokens.css` (waarden: `DESIGN.md` hoofdstuk 2) en zijn ook Tailwind-utilities:

| Utility | Waarde | Gebruik |
|---|---|---|
| `bg-bg` / `bg-surface` | `#ffffff` | pagina / zwevende vlakken (nav, sheet, kaartknoppen) |
| `bg-fill` | `#f3f5f6` | gegroepeerde vlakken, invoervelden, inactieve chips |
| `bg-fill-2` | `#e9edef` | ingedrukte staat, voortgangsspoor |
| `text-ink` | `#111a1f` | tekst en koppen (standaard op body) |
| `text-muted` | `#5b6770` | secundaire tekst |
| `bg-line` / `border-line` | `#e4e8eb` | haarlijnen |
| `bg-accent` | `#2e9e6b` | hoofdactie (vulling), "werkt" |
| `text-accent-700` | `#1f7a52` | groene tekst en iconen op wit, actieve nav, focusring |
| `text-accent-800` | `#19634a` | tekst op de lichtgroene chip (`Chip tone="ok"`); accent-700 haalt op een Group (fill) maar 4,3:1 |
| `text-primary` / `text-primary-600` | `#0f4a66` / `#0f5f85` | alleen informatief: links, "jij bent hier", info-chips |
| `bg-warn`, `bg-danger` | `#e0a526`, `#d9534f` | "vol/druk", "defect/fout" |
| `text-warn-700`, `text-danger-700` | `#7a5200`, `#b03a37` | donkere varianten voor **tekst** op wit/lichte vlakken (contrast >= 4,5:1) |
| `rounded-card` / `rounded-group` | 20 px | groepen |
| `rounded-field` | 14 px | invoervelden |
| `rounded-sheet` | 24 px | bovenhoeken van sheets en kaartpaneel |
| `rounded-button` | 9999 px | knoppen (pillen) |
| `shadow-float` | zie tokens | alleen zwevende elementen |
| `shadow-pin` | zie tokens | kaartmarkers |

Ook: `bg-accent/12` (opaciteit). Tekst op `text-accent`, `text-warn` of `text-danger` direct op wit haalt geen 4,5:1: gebruik de `-700`-varianten. Wit op `bg-accent` alleen met tekst >= 17 px vet of een icoon. Hulpklassen: `text-small` (14 px), `text-balance` (44 px vet, tabular-nums; gebruik liever `BigNumber`). CSS-variabelen: `var(--color-ink)` enz., `--nav-h`, `--z-*`, `--ease-soft`, `--duration-fast` (150ms), `--duration-base` (220ms). Typografie (basis in `index.css`): body 17 px / 1,45; h1 32 px / 700; h2 20 px / 700; h3 17 px / 600; secundair `text-[15px] text-muted`; bijschrift `text-[13px] font-medium text-muted`. Fontstack: systeemfont (SF Pro op Apple). Status altijd met kleur én tekst. Aanraakdoelen minimaal 44 px (`min-h-11 min-w-11`). Zichtbare focus staat globaal aan (ring 2 px in accent-700). Animaties kort (150-250 ms); `prefers-reduced-motion` wordt globaal gerespecteerd. Icoon-only knoppen krijgen een `aria-label`; decoratieve iconen `aria-hidden`.

Leaflet-CSS is al globaal geladen. Gebruik voor markers `L.divIcon` (gekleurd met `statusColor(status)`) in plaats van de standaard marker-afbeeldingen (die werken niet met de bundler zonder extra werk). De kaartcontainer heeft `z-index: 0` zodat knoppen, sheet en nav erboven blijven; geef het kaartelement zelf een expliciete hoogte.

## UI-kit (`import { ... } from '../../components/ui'`)

```ts
Button(props: {
  variant?: 'primary' | 'secondary' | 'surface' | 'ghost' | 'accent' | 'danger' | 'danger-ghost';
                                                            // default 'primary'. accent = hoofdactie (groen, 17px vet, max. één per scherm); primary = zwarte (ink) stevige actie; secondary = fill;
                                                            // surface = wit, voor een knop BINNEN een Group (secondary is daar onzichtbaar); ghost = groene tekst;
                                                            // danger = rood gevuld (alleen als bevestigingsstap, bv. Verwijderen); danger-ghost = rode tekst (eerste, lichte stap, bv. Demo resetten)
  size?: 'sm' | 'md' | 'lg';                                // hoogte 44 (15 px tekst, in een rij of naast een veld) / 52 / 56 px, pilvorm
  fullWidth?: boolean;
  icon?: ReactNode;                                         // vóór de tekst
  to?: string;                                              // rendert als <Link>; met disabled wordt het een uitgeschakelde <button>
  disabled?: boolean; onClick?, type?, aria-*, ...          // alle andere <button>-props
  className?: string; children
})
Group(props: { as?: 'div'|'section'|'article'|'li'|'ul'|'ol'; padded?: boolean /* default true; false = lijst tot de rand, overflow-hidden */; className?; ...HTML-attrs })
   // fill-achtergrond, radius 20, geen rand, geen schaduw. Nooit nesten.
Card = Group   // oude naam, zelfde component en props; type CardProps = GroupProps
ListRow(props: {
  title: ReactNode; subtitle?: ReactNode;                   // 17 px / 15 px muted
  icon?: ReactNode;                                         // links, in een witte cirkel van 36 px (zelf aria-hidden zetten)
  value?: ReactNode;                                        // rechts, muted, tabular-nums
  children?: ReactNode;                                     // vrije inhoud rechts (chip, ...), na value en vóór de chevron
  current?: boolean;                                        // aria-current="true": jouw rij in een lijst (bv. eigen plek op het scoreboard)
  chevron?: boolean;                                        // default true als `to` is gezet
  to?: string;                                              // rij is een <Link>
  onClick?: MouseEventHandler<HTMLElement>;                 // rij is een <button>
  as?: 'div' | 'li';                                        // default 'div'; 'li' binnen <Group as="ul" padded={false}>
  className?: string; 'aria-label'?: string;
})
   // Minimaal 56 px hoog. Gebruik binnen <Group padded={false}>. Tussen opeenvolgende rijen komt automatisch een haarlijn (CSS `.list-row + .list-row`) die inspringt tot de tekst (16 px, of 64 px met icoon).
IconButton(props: {
  'aria-label': string;                                     // verplicht
  variant?: 'fill' | 'floating' | 'accent';                 // default 'fill'; floating = wit + shadow-float (boven de kaart); accent = groen (de hoofdactie, bv. Verstuur)
  size?: 44 | 48 | 52;                                      // default 44; 52 staat naast een invoerveld van 52 px
  to?: string;                                              // rendert als <Link>
  children: ReactNode;                                      // het icoon (lucide, 22-24 px, aria-hidden)
  className?; onClick?, disabled?, ...                      // overige <button>-props
})
SectionTitle(props: { children; as?: 'h2' | 'h3'; action?: ReactNode /* rechts */; className? })   // h2 20 px / 700
BigNumber(props: { children; as?: 'p' | 'div' | 'span'; size?: 'md' | 'sm'; className? })       // md 44 px (default) / sm 32 px, 700, tabular-nums; geef formatEuro(...) mee
inputClassName: string; textareaClassName: string          // veldstijl: fill, geen rand, radius 14, hoogte 52 (textarea min-h-28), focusring accent-700, foutring danger-700 via aria-invalid
amountInputClassName: string; amountInputLargeClassName: string   // bedragveld met ruimte links voor een €-teken dat erboven staat (52 px / groot 64 px, 32 px vet). Zie wallet/AmountField.
Chip(props: { tone?: 'ok'|'warn'|'danger'|'info'|'neutral'; icon?: ReactNode; className?; children })   // statisch label, pil van 28 px, 13 px / 600
StatusChip(props: { status: MachineStatus; className? })   // Werkt / Defect / Vol, met kleur, icoon en tekst
CrowdChip(props: { crowd: Crowd; className? })             // Rustig / Normaal / Druk
ProgressBar(props: { value: number; max?: number /* default 100 */; label: string /* aria-label */; tone?: 'accent'|'primary'|'warn'; className? })   // 8 px, spoor fill-2
Sheet(props: { open: boolean; onClose: () => void; title: string; children })   // bottom sheet in een portal, boven de nav; greep, titel (h2), sluitknop; Escape, backdrop en kruisje sluiten; rendert niets als open=false
ToastProvider({ children })                                // staat al in App.tsx
useToast(): (message: string, options?: { tone?: 'success'|'error'|'info'; duration?: number /* ms, default 3500 */ }) => void   // donkere pil boven de nav; de toon zit in het icoon
EmptyState(props: { icon?: ReactNode; title: string; description?: string; action?: ReactNode; className? })   // icoon in cirkel van fill
PageHeader(props: { title: string; description?: string; action?: ReactNode; className? })   // intro-blok (h2) bovenaan een pagina
```

Typen die ook worden geëxporteerd: `ButtonProps`, `ButtonVariant`, `ButtonSize`, `GroupProps`, `CardProps`, `ListRowProps`, `IconButtonProps`, `IconButtonVariant`, `SectionTitleProps`, `BigNumberProps`, `ChipProps`, `ChipTone`, `ProgressBarProps`, `SheetProps`, `ShowToast`, `ToastTone`, `EmptyStateProps`, `PageHeaderProps`.

Voorbeeld:

```tsx
const toast = useToast();
<section className="flex flex-col gap-3" aria-labelledby="x">
  <SectionTitle>Spaardoel</SectionTitle>
  <Group>
    <BigNumber>{formatEuro(balance)}</BigNumber>
    <ProgressBar value={balance} max={goal.targetAmount} label="Voortgang spaardoel" className="mt-3" />
  </Group>
  <Group padded={false}>
    <ListRow to={ROUTES.donate} icon={<Heart size={20} aria-hidden />} title="Doneren" subtitle="Steun een goed doel" />
    <ListRow to={ROUTES.payout} icon={<Landmark size={20} aria-hidden />} title="Uitbetalen" value={formatEuro(balance)} />
  </Group>
  <Button variant="accent" size="lg" fullWidth to={ROUTES.map}>Inleveren starten</Button>
</section>
```

**Geen `!`-overrides en geen losse `<button>`-elementen voor knoppen**: `cn()` is een gewone join en lost conflicterende Tailwind-klassen niet op (`h-13!` of een tweede `px-` wint alleen bij toeval). Mist een knopvorm, voeg dan een variant of `size` toe aan de UI-kit. Uitzondering: schakelaars die geen knopvorm zijn (kaartfilters, snelle vragen, tabs, bedragkeuzes) zijn eigen `<button>`s of labels met `aria-pressed`/`role`.

Filterchips (klikbaar) maak je zelf als `<button>` (min-h-11) met `rounded-full` en `aria-pressed` (actief: `bg-ink text-white`, inactief: `bg-fill text-ink`); `Chip` is alleen een label. `cn(...)` voor class-namen staat in `src/lib/cn.ts`.

## Types (`src/types`)

`MachineStatus`, `Crowd`, `Review`, `Location`, `Charity`, `TransactionType`, `Transaction`, `Reward`, `LeaderboardEntry`, `FaqItem`, `SavingsGoal`, exact volgens hoofdstuk 5 van het bouwplan.

**Bedragen in `Transaction.amount` zijn getekend:** positief = bijschrijving (deposit), negatief = afschrijving (donation, payout), 0 = reward (punten, geen euro's). Datums zijn ISO-strings (`new Date().toISOString()`); `Review.date` is `YYYY-MM-DD`.

## Data (`src/data/`)

```ts
// constants.ts
USER_POSITION = { lat: 52.0907, lng: 5.1214 };  DEPOSIT_PER_ITEM = 0.15;  POINTS_PER_ITEM = 5;
INITIAL_USER = { name: 'Lotte', balance: 3.4, points: 430, totalItems: 86 };  DEMO_IBAN  // nep-IBAN, alleen weergave
// locations.ts    locations: Location[]          (8 stuks: 5 working, 2 defect, 1 full; de dichtstbijzijnde is een defecte Spar, dus filter op status)
// charities.ts    charities: Charity[]           (4 stuks, 'egelopvang-zeist' = verified, 800 / 450)
// rewards.ts      rewards: Reward[]              (6 stuks, 1 sponsored; ook de bron voor de Shop-tab)
// leaderboard.ts  leaderboard: LeaderboardEntry[] (8 stuks, Lotte `isUser` op plek 4; vervang haar `items` door store.totalItems en sorteer opnieuw)
// faq.ts          faqItems: FaqItem[] (8 faq + 5 tips), faqOnly, tips
// transactions.ts initialTransactions, createInitialTransactions()
```

Lees voor **live gegevens** (locaties, doelen, saldo) altijd uit de store, niet rechtstreeks uit `data/`: de store bevat de bewaarde, gewijzigde versie. `rewards`, `leaderboard` en `faqItems` zijn statisch en lees je wel uit `data/`.

## Store (`import { useAppStore } from '../../store/useAppStore'`)

Zustand met `persist` (key `statiegeld-demo`). Gebruik selectors: `const balance = useAppStore((s) => s.balance);` (nooit het hele store-object selecteren in één call zonder `useShallow`).

State: `balance: number`, `points: number`, `totalItems: number`, `transactions: Transaction[]` (nieuwste eerst), `savingsGoal: SavingsGoal | null` (start: "Nieuwe hardloopschoenen", € 20), `redeemedRewardIds: string[]`, `locations: Location[]`, `charities: Charity[]`.

Acties (alle bedragen worden op centen afgerond; elke saldowijziging voegt een `Transaction` toe):

```ts
type ActionResult = { ok: boolean; error?: string };   // error is een Nederlandse melding voor de UI
addDeposit(items: number, amount: number, locationName: string): void
   // saldo += amount, totalItems += items, points += items * POINTS_PER_ITEM, transactie 'deposit' ("Inleveren bij <naam>"); negeert items <= 0 of amount <= 0.
   // De store voorkomt GEEN dubbele aanroepen: roep het in jouw pagina precies één keer aan.
donate(charityId: string, amount: number): ActionResult
   // weigert onbekend doel, bedrag <= 0 en bedrag > saldo; verlaagt saldo, verhoogt charity.raisedAmount, transactie 'donation' (negatief)
payout(amount: number): ActionResult
   // weigert bedrag <= 0 en bedrag > saldo; transactie 'payout' (negatief)
setSavingsGoal(goal: SavingsGoal | null): void
redeemReward(rewardId: string): ActionResult
   // weigert te weinig punten en al ingewisselde beloningen; punten -= costPoints, id in redeemedRewardIds, transactie 'reward' (bedrag 0)
addReview(locationId: string, review: { author: string; rating: 1|2|3|4|5; text: string }): void
   // id en datum worden gegenereerd; nieuwste review komt bovenaan
resetDemo(): void   // alles terug naar de startdata
```

Ook geëxporteerd: types `ActionResult`, `NewReview`, `AppState`, `AppActions`, `AppStore`. Buiten React: `useAppStore.getState()`.

## Format-helpers (`import { ... } from '../../lib/format'`)

```ts
formatEuro(value: number, options?: { signed?: boolean }): string  // 3.4 -> "€ 3,40"; -0.5 -> "-€ 0,50"; signed: 0.5 -> "+€ 0,50"
roundCents(value: number): number                                  // rond af op centen na elke berekening
formatDate(iso: string, options?: { withTime?: boolean }): string  // "12 nov 2026" / "12 nov 2026, 14:00"
formatMonthShort(iso: string): string                              // "nov" (voor staafdiagrammen)
formatDistance(km: number): string                                 // 0.45 -> "450 m"; 1.23 -> "1,2 km"
distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number   // haversine, in km
statusLabel(status: MachineStatus): string   // 'Werkt' | 'Defect' | 'Vol'
crowdLabel(crowd: Crowd): string             // 'Rustig' | 'Normaal' | 'Druk'
statusColor(status: MachineStatus): string   // hex, voor kaartmarkers
crowdColor(crowd: Crowd): string             // hex
```

Voorbeeld "dichtstbijzijnde werkende locatie":

```ts
const nearest = [...locations].filter((l) => l.status === 'working')
  .sort((a, b) => distanceKm(USER_POSITION, a) - distanceKm(USER_POSITION, b))[0];
```
