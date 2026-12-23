# Regler för det här projektet

Ägaren är nybörjare på kodning och bygger med "vibe kodning". Förklara enkelt och undvik jargong.

## Språk
- Svara på svenska. Texten i appen är på svenska.

## Arbetssätt
1. Små steg: en ändring i taget.
2. Jobba i en egen gren (`andring-kort-namn`), aldrig direkt på `main`.
3. Kör `node scripts/check.js` före varje push. Pusha inte om något är rött.
4. Pusha grenen. Cloudflare ger en provadress. Ägaren testar och godkänner.
5. Först efter godkännande slås grenen ihop med `main`, vilket publicerar sidan.
6. Uppdatera ändringsloggen och idélistan i `README.md` i samma ändring.
7. Fråga innan större ändringar, till exempel ny struktur eller nya verktyg.

## Struktur
- `public/index.html`: sidans innehåll
- `public/style.css`: utseende
- `public/logic.js`: ren logik utan webbläsarkod (testbar)
- `public/app.js`: knappar, lista och sparande i webbläsaren
- `src/index.js`: körs hos Cloudflare och sparar den gemensamma listan (hemligheten `KOD`)
- `tests/`: tester av logiken
- `scripts/check.js`: kontroll som körs före push
- `wrangler.jsonc`: Cloudflare-inställningar

## Regler
- Inga lösenord, nycklar eller personuppgifter i repot. Det är publikt.
- Ny logik ska ha ett test i `tests/`.
- Håll det enkelt: inga ramverk eller verktyg utan att ägaren har godkänt det.
- Commit-meddelanden ska vara korta och på svenska.
