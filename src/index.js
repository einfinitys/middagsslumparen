// Körs hos Cloudflare: sparar den gemensamma listan.
// Alla får läsa. För att ändra krävs koden i hemligheten KOD (läggs in i Cloudflare).
import { DurableObject } from "cloudflare:workers";
import logik from "../public/logic.js";

const START = { ratter: ["Tacos", "Pasta pesto", "Köttbullar med potatismos", "Linssoppa", "Lax i ugn"], recept: {} };
const svar = (data, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });

// Databasen: en enda lista.
export class Lista extends DurableObject {
  async hamta() {
    return (await this.ctx.storage.get("data")) || START;
  }
  async andra(andring) {
    try {
      const ny = logik.andra(await this.hamta(), andring);
      await this.ctx.storage.put("data", ny);
      return { data: ny };
    } catch (e) {
      return { fel: e.message };
    }
  }
}

async function rattKod(given, ratt) {
  const hasha = t => crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return crypto.subtle.timingSafeEqual(await hasha(given), await hasha(ratt));
}

export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).pathname !== "/api/lista") return new Response("Finns inte", { status: 404 });
    const lista = ctx.exports.Lista.getByName("familjen");
    if (request.method === "GET") return svar(await lista.hamta());
    if (request.method !== "POST") return svar({ fel: "Går inte." }, 405);

    // Utan en tillräckligt lång kod i Cloudflare går det inte att ändra alls.
    if (!env.KOD || env.KOD.length < 12) return svar({ fel: "Ingen kod är inlagd i Cloudflare än (minst 12 tecken)." }, 503);
    const text = await request.text();
    if (text.length > 100000) return svar({ fel: "För mycket på en gång." }, 413);
    let kropp;
    try { kropp = JSON.parse(text); } catch (e) {}
    if (!kropp || typeof kropp.andring !== "object" || !kropp.andring) return svar({ fel: "Går inte att läsa." }, 400);
    if (!(await rattKod(String(kropp.kod || "").trim(), env.KOD.trim()))) return svar({ fel: "Fel kod." }, 401);

    const resultat = await lista.andra(kropp.andring);
    return resultat.fel ? svar({ fel: resultat.fel }, 400) : svar(resultat.data);
  }
};
