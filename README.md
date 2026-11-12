# Statiegeld-app (prototype)

PWA-prototype van de statiegeld-app. Alleen frontend, met verzonnen data die in `localStorage` wordt bewaard (key `statiegeld-demo`). Zie het bouwplan "5.10 Bouwplan app-prototype (PWA)" in de Obsidian-vault.

## Starten

```sh
bun install
bun run dev        # ontwikkelserver
bun run build      # tsc -b + productiebuild (+ service worker en manifest)
bun run preview    # productiebuild lokaal serveren (poort 4173)
```

Stack: Vite, React 19, TypeScript, Tailwind CSS v4, react-router-dom, zustand (persist), leaflet / react-leaflet, lucide-react, vite-plugin-pwa.

## Structuur

```
src/app/            App, AppShell (header + bottom nav), router.tsx, routes.ts
src/styles/         tokens.css (design tokens), index.css
src/components/ui/  UI-kit (Button, Card, Chip, StatusChip, CrowdChip, ProgressBar, Sheet, Toast, EmptyState, PageHeader)
src/data/           verzonnen startdata + constanten
src/store/          useAppStore.ts (zustand + persist)
src/types/          index.ts (datamodel)
src/lib/            format.ts (euro, datum, afstand), cn.ts
src/features/       home, map, deposit, wallet, stats, rewards, help (één map per feature)
```

Werk je aan een feature? Lees `CONVENTIONS.md` en wijzig alleen bestanden in je eigen map `src/features/<naam>/`.

## Tips

- "Demo resetten" (op de Hulp-pagina) zet alle data terug naar de startdata. Handmatig: verwijder `statiegeld-demo` uit localStorage.
- De service worker cachet de build. Zie je na `bun run build` oude code in `preview`, herlaad dan twee keer of leeg de site-data in DevTools.
- Na het wijzigen van startdata in `src/data/` moet je "Demo resetten" gebruiken (of de `version` in de store ophogen), anders blijft de oude bewaarde data staan.
- Iconen: `public/favicon.svg` is de bron. PNG's maak je opnieuw met `sips -s format png -z 512 512 public/favicon.svg --out public/icon-512.png` (en 192 / 180 voor `icon-192.png` / `apple-touch-icon.png`).
