// Webbläsardelen: knappar, lista och sparande. Logiken finns i logic.js.
const STARTRATTER = ["Tacos", "Pasta pesto", "Köttbullar med potatismos", "Linssoppa", "Lax i ugn"];
let ratter = STARTRATTER;
try {
  const sparad = JSON.parse(localStorage.getItem("ratter"));
  if (Array.isArray(sparad)) ratter = sparad;
} catch (e) {}

// Recepten sparas för sig: { "Tacos": { text, lank } }
let recept = {};
try {
  const sparade = JSON.parse(localStorage.getItem("recept"));
  if (sparade && typeof sparade === "object") recept = sparade;
} catch (e) {}
let oppen = "";

const $ = id => document.getElementById(id);
const harRecept = ratt => Object.hasOwn(recept, ratt);

function sparaRecept() {
  try { localStorage.setItem("recept", JSON.stringify(recept)); return true; } catch (e) { return false; }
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

function visaRecept(ratt) {
  oppen = ratt;
  const r = harRecept(ratt) ? recept[ratt] : {};
  $("receptnamn").textContent = ratt;
  $("recepttext").value = r.text || "";
  $("receptlank").value = r.lank || "";
  $("receptfel").textContent = "";
  const lank = sakerLank(r.lank || "");
  $("oppna").hidden = !lank;
  if (lank) $("oppna").href = lank;
  $("receptruta").showModal();
}

function visa() {
  try { localStorage.setItem("ratter", JSON.stringify(ratter)); } catch (e) {}
  $("lista").replaceChildren(...ratter.map((ratt, i) => {
    const li = document.createElement("li");
    const knapp = document.createElement("button");
    knapp.textContent = "✕";
    knapp.setAttribute("aria-label", "Ta bort " + ratt);
    knapp.onclick = () => {
      const kvar = taBort(ratter, i);
      if (harRecept(ratt) && !kvar.includes(ratt)) {
        if (!confirm("Ta bort " + ratt + " och dess recept?")) return;
        delete recept[ratt];
        sparaRecept();
      }
      ratter = kvar;
      visa();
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

$("receptform").onsubmit = e => {
  e.preventDefault();
  const text = $("recepttext").value.trim();
  const lank = sakerLank($("receptlank").value);
  if (lank === null) {
    $("receptfel").textContent = "Länken ser inte rätt ut. Den ska vara en webbadress.";
    return;
  }
  const fore = recept[oppen];
  const fanns = harRecept(oppen);
  if (text || lank) recept[oppen] = { text, lank };
  else delete recept[oppen];
  if (!sparaRecept()) {
    if (fanns) recept[oppen] = fore; else delete recept[oppen];
    $("receptfel").textContent = "Det gick inte att spara i den här webbläsaren.";
    return;
  }
  $("receptruta").close();
  visa();
};

$("stang").onclick = () => $("receptruta").close();

$("form").onsubmit = e => {
  e.preventDefault();
  ratter = laggTill(ratter, $("ny").value);
  $("ny").value = "";
  visa();
};

visa();
