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
  async bild(id) {
    return (await this.ctx.storage.get("bild:" + id)) || null;
  }
  async andra(andring) {
    try {
      const fore = await this.hamta();
      // Bildens id bestäms här, aldrig av den som skickar.
      delete andring.bildId;
      let nyBild;
      if (andring.typ === "recept" && andring.bild === null) andring.bildId = null;
      else if (andring.typ === "recept" && andring.bild !== undefined) {
        nyBild = lasBild(andring.bild);
        andring.bildId = crypto.randomUUID();
      }
      const ny = logik.andra(fore, andring);
      if (nyBild) await this.ctx.storage.put("bild:" + andring.bildId, nyBild);
      await this.ctx.storage.put("data", ny);
      // Städa bort bilder som inte längre används.
      const kvar = new Set(Object.values(ny.recept).map(r => r.bild));
      for (const r of Object.values(fore.recept)) if (r.bild && !kvar.has(r.bild)) await this.ctx.storage.delete("bild:" + r.bild);
      return { data: ny };
    } catch (e) {
      return { fel: e.message };
    }
  }
}

// Tar bara emot små JPEG-bilder (webbsidan förminskar dem innan de skickas).
function lasBild(text) {
  const start = "data:image/jpeg;base64,";
  if (typeof text !== "string" || !text.startsWith(start) || text.length > 400000) throw new Error("Bilden går inte att använda.");
  const bytes = Uint8Array.from(atob(text.slice(start.length)), t => t.charCodeAt(0));
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw new Error("Bilden går inte att använda.");
  return bytes;
}

async function rattKod(given, ratt) {
  const hasha = t => crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return crypto.subtle.timingSafeEqual(await hasha(given), await hasha(ratt));
}

export default {
  async fetch(request, env, ctx) {
    const vag = new URL(request.url).pathname;
    const lista = ctx.exports.Lista.getByName("familjen");
    if (vag.startsWith("/api/bild/") && request.method === "GET") {
      const bild = await lista.bild(vag.slice("/api/bild/".length));
      if (!bild) return new Response("Finns inte", { status: 404 });
      return new Response(bild, { headers: { "content-type": "image/jpeg", "x-content-type-options": "nosniff", "cache-control": "max-age=31536000, immutable" } });
    }
    if (vag !== "/api/lista") return new Response("Finns inte", { status: 404 });
    if (request.method === "GET") return svar(await lista.hamta());
    if (request.method !== "POST") return svar({ fel: "Går inte." }, 405);

    // Utan en tillräckligt lång kod i Cloudflare går det inte att ändra alls.
    if (!env.KOD || env.KOD.length < 12) return svar({ fel: "Ingen kod är inlagd i Cloudflare än (minst 12 tecken)." }, 503);
    const text = await request.text();
    if (text.length > 500000) return svar({ fel: "För mycket på en gång." }, 413);
    let kropp;
    try { kropp = JSON.parse(text); } catch (e) {}
    if (!kropp || typeof kropp.andring !== "object" || !kropp.andring) return svar({ fel: "Går inte att läsa." }, 400);
    if (!(await rattKod(String(kropp.kod || "").trim(), env.KOD.trim()))) return svar({ fel: "Fel kod." }, 401);

    const resultat = await lista.andra(kropp.andring);
    return resultat.fel ? svar({ fel: resultat.fel }, 400) : svar(resultat.data);
  }
};
