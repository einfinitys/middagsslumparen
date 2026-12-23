# Middagsslumparen

En liten webbsida som slumpar fram vad du ska äta till middag. Du kan lägga till och ta bort egna rätter och skriva recept till dem (text, länk och bild). Listan är gemensam för alla enheter. Alla med adressen kan se den, men för att ändra krävs en gemensam kod.

**Live:** https://middagsslumparen.einfinitys.workers.dev/

## Struktur
- `public/`: själva sidan (`index.html`, `style.css`, `logic.js`, `app.js`)
- `src/index.js`: körs hos Cloudflare och sparar den gemensamma listan (Durable Object `Lista`)
- Hemlighet i Cloudflare: `KOD` (värdet läggs aldrig i repot), både för sidan och för Previews Base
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
- [x] Bild till receptet
- [x] Gemensam lista mellan enheter
- [ ] Säkerhetskopia av den gemensamma listan

## Ändringslogg
- 2026-12-23: Bild till receptet: eget foto, förminskat innan det sparas.
- 2026-12-23: Gemensam lista och recept för alla enheter, med kod för att ändra.
- 2026-12-23: Lade till `src/index.js` så att hemligheter kan läggas in i Cloudflare. Sidan fungerar som förut.
- 2026-12-23: Recept: klicka på en rätt och spara text och länk.
- 2026-12-23: Rättade provadressen: lade till `previews` i `wrangler.jsonc`.
- 2026-12-23: Ny struktur: sidan delad i flera filer, tester, kontrollskript och projektregler.
- 2026-12-16: Första versionen publicerad.
