# Middagsslumparen

En liten webbsida som slumpar fram vad du ska äta till middag. Du kan lägga till och ta bort egna rätter, och listan sparas i webbläsaren.

**Live:** https://middagsslumparen.einfinitys.workers.dev/

## Så fungerar det
- `public/index.html` är hela appen (HTML, CSS och JavaScript i en fil).
- `wrangler.jsonc` talar om för Cloudflare att `public/` ska publiceras.
- Varje ändring som pushas till `main` publiceras automatiskt av Cloudflare, oftast inom en minut.

## Arbetssätt
Byggs med vibe kodning: ändringar beskrivs i chatten med Claude, som skriver koden och skickar den hit.

## Idéer att bygga vidare på
- [ ] Andra färger och en liten animation när det slumpas
- [ ] Filter, till exempel vegetariskt eller snabbt
- [ ] Veckomeny som slumpar måndag till söndag
- [ ] Fler starträtter

## Ändringslogg
- 2026-12-16: Första versionen publicerad.
