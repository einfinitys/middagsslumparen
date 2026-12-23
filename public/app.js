// Webbläsardelen: knappar, lista och recept. Listan hämtas från Cloudflare.
let ratter = [];
let recept = {};
let oppen = "";
// undefined = behåll bilden, null = ta bort den, annars en ny bild.
let nyBild;

const $ = id => document.getElementById(id);
const harRecept = ratt => Object.hasOwn(recept, ratt);
const las = nyckel => { try { return localStorage.getItem(nyckel); } catch (e) { return null; } };
const skriv = (nyckel, varde) => { try { localStorage.setItem(nyckel, varde); } catch (e) {} };

function uppdatera(data) {
  ratter = data.ratter;
  recept = data.recept;
  visa();
}

async function hamta() {
  try {
    const svar = await fetch("/api/lista");
    if (!svar.ok) throw new Error();
    uppdatera(await svar.json());
    $("status").textContent = "";
  } catch (e) {
    $("status").textContent = "Kunde inte hämta listan. Ladda om sidan.";
  }
}

// Skickar en ändring. Ger "" om det gick bra, annars en förklaring.
async function skicka(andring) {
  const kod = las("kod") || prompt("Skriv den gemensamma koden för att ändra:");
  if (!kod) return "Ingen kod angiven, inget ändrades.";
  try {
    const svar = await fetch("/api/lista", { method: "POST", body: JSON.stringify({ kod, andring }) });
    const data = await svar.json();
    if (svar.status === 401) skriv("kod", "");
    if (!svar.ok) return data.fel || "Det gick inte att spara.";
    skriv("kod", kod);
    uppdatera(data);
    return "";
  } catch (e) {
    return "Det gick inte att spara. Kontrollera uppkopplingen.";
  }
}

// En knapp med rättens namn som öppnar receptet.
function rattKnapp(ratt) {
  const knapp = document.createElement("button");
  knapp.type = "button";
  knapp.className = "ratt";
  knapp.textContent = ratt;
  knapp.onclick = () => visaRecept(ratt);
  return knapp;
}

function visaBild(adress) {
  $("bild").hidden = !adress;
  $("tabortbild").hidden = !adress;
  if (adress) $("bild").src = adress;
  else $("bild").removeAttribute("src");
}

// Förminskar fotot så att det tar lite plats. Platsuppgifter i fotot följer inte med.
async function forminska(fil) {
  const adress = URL.createObjectURL(fil);
  try {
    const foto = new Image();
    foto.src = adress;
    await foto.decode();
    for (let max = 1000; max >= 300; max -= 200) {
      const skala = Math.min(1, max / Math.max(foto.width, foto.height));
      const duk = document.createElement("canvas");
      duk.width = Math.max(1, Math.round(foto.width * skala));
      duk.height = Math.max(1, Math.round(foto.height * skala));
      const rita = duk.getContext("2d");
      rita.fillStyle = "#fff";
      rita.fillRect(0, 0, duk.width, duk.height);
      rita.drawImage(foto, 0, 0, duk.width, duk.height);
      const data = duk.toDataURL("image/jpeg", 0.75);
      if (data.length <= 350000) return data;
    }
    throw new Error("för stor");
  } finally {
    URL.revokeObjectURL(adress);
  }
}

function visaRecept(ratt) {
  oppen = ratt;
  const r = harRecept(ratt) ? recept[ratt] : {};
  $("receptnamn").textContent = ratt;
  $("recepttext").value = r.text || "";
  $("receptlank").value = r.lank || "";
  $("receptfel").textContent = "";
  nyBild = undefined;
  $("bildfil").value = "";
  $("spara").disabled = false;
  visaBild(r.bild ? "/api/bild/" + r.bild : "");
  const lank = sakerLank(r.lank || "");
  $("oppna").hidden = !lank;
  if (lank) $("oppna").href = lank;
  $("receptruta").showModal();
}

function visa() {
  $("lista").replaceChildren(...ratter.map(ratt => {
    const li = document.createElement("li");
    const knapp = document.createElement("button");
    knapp.textContent = "✕";
    knapp.setAttribute("aria-label", "Ta bort " + ratt);
    knapp.onclick = async () => {
      if (harRecept(ratt) && !confirm("Ta bort " + ratt + " och dess recept för alla?")) return;
      $("status").textContent = await skicka({ typ: "taBort", namn: ratt });
    };
    const namn = rattKnapp(ratt);
    if (harRecept(ratt)) namn.dataset.recept = "ja";
    li.append(namn, knapp);
    return li;
  }));
}

$("slumpa").onclick = () => {
  const val = valjRatt(ratter, $("resultat").textContent);
  $("resultat").replaceChildren(val ? rattKnapp(val) : "Lägg till en rätt först");
  $("tips").hidden = !val;
};

$("form").onsubmit = async e => {
  e.preventDefault();
  const fel = await skicka({ typ: "laggTill", namn: $("ny").value });
  if (!fel) $("ny").value = "";
  $("status").textContent = fel;
};

$("receptform").onsubmit = async e => {
  e.preventDefault();
  if (sakerLank($("receptlank").value) === null) {
    $("receptfel").textContent = "Länken ser inte rätt ut. Den ska vara en webbadress.";
    return;
  }
  $("spara").disabled = true;
  const fel = await skicka({ typ: "recept", ratt: oppen, text: $("recepttext").value, lank: $("receptlank").value, bild: nyBild });
  $("spara").disabled = false;
  if (fel) $("receptfel").textContent = fel;
  else $("receptruta").close();
};

$("bildfil").onchange = async () => {
  const fil = $("bildfil").files[0];
  if (!fil) return;
  $("spara").disabled = true;
  $("receptfel").textContent = "";
  try {
    nyBild = await forminska(fil);
    visaBild(nyBild);
  } catch (e) {
    $("receptfel").textContent = "Bilden gick inte att läsa. Prova en annan.";
  }
  $("spara").disabled = false;
};

$("tabortbild").onclick = () => {
  nyBild = null;
  $("bildfil").value = "";
  visaBild("");
};

$("stang").onclick = () => $("receptruta").close();

// Rätter och recept som sparats på den här enheten tidigare kan flyttas över en gång.
function gamla(nyckel) {
  try { return JSON.parse(las(nyckel)); } catch (e) { return null; }
}
if ((gamla("ratter") || gamla("recept")) && !las("flyttad")) $("flytta").hidden = false;
$("flytta").onclick = async () => {
  const sparade = gamla("recept") || {};
  const namn = Array.isArray(gamla("ratter")) ? gamla("ratter") : Object.keys(sparade);
  const fel = await skicka({ typ: "flytta", ratter: namn, recept: sparade });
  $("status").textContent = fel || "Klart, dina sparade rätter finns nu i den gemensamma listan.";
  if (!fel) { skriv("flyttad", "ja"); $("flytta").hidden = true; }
};

// Hämta på nytt när man kommer tillbaka till sidan.
document.addEventListener("visibilitychange", () => { if (!document.hidden) hamta(); });
hamta();
