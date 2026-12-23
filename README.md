# Middagsslumparen

En liten webbsida som slumpar fram vad du ska äta till middag. Du kan lägga till och ta bort egna rätter och skriva recept till dem (text och länk). Allt sparas i webbläsaren.

**Live:** https://middagsslumparen.einfinitys.workers.dev/

## Struktur
- `public/`: själva sidan (`index.html`, `style.css`, `logic.js`, `app.js`)
- `tests/` och `scripts/check.js`: kontroll som körs före varje push (`node scripts/check.js`)
- `wrangler.jsonc`: talar om för Cloudflare att `public/` ska publiceras
- `CLAUDE.md`: spelregler för hur vi bygger

## Arbetssätt
Byggs med vibe kodning: ändringar beskrivs i chatten med Claude, som skriver koden.
1. Ändringen byggs i en egen gren och kontrolleras med `node scripts/check.js`.
2. Grenen pushas och Cloudflare skapar en provadress.
3. Efter godkännande slås den ihop med `main`, och Cloudflare publicerar sidan automatiskt.

## Idéer att bygga vidare på
- [ ] Andra färger och en liten animation när det slumpas
- [ ] Filter, till exempel vegetariskt eller snabbt
- [ ] Veckomeny som slumpar måndag till söndag
- [ ] Fler starträtter
- [ ] Bild till receptet
- [ ] Säkerhetskopia eller flytt av rätter och recept mellan enheter

## Ändringslogg
- 2026-12-23: Lade till `src/index.js` så att hemligheter kan läggas in i Cloudflare. Sidan fungerar som förut.
- 2026-12-23: Recept: klicka på en rätt och spara text och länk.
- 2026-12-23: Rättade provadressen: lade till `previews` i `wrangler.jsonc`.
- 2026-12-23: Ny struktur: sidan delad i flera filer, tester, kontrollskript och projektregler.
- 2026-12-16: Första versionen publicerad.
