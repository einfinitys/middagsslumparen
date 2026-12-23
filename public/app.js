// Webbläsardelen: knappar, lista och sparande. Logiken finns i logic.js.
const STARTRATTER = ["Tacos", "Pasta pesto", "Köttbullar med potatismos", "Linssoppa", "Lax i ugn"];
let ratter = STARTRATTER;
try {
  const sparad = JSON.parse(localStorage.getItem("ratter"));
  if (Array.isArray(sparad)) ratter = sparad;
} catch (e) {}

const $ = id => document.getElementById(id);

function visa() {
  try { localStorage.setItem("ratter", JSON.stringify(ratter)); } catch (e) {}
  $("lista").replaceChildren(...ratter.map((ratt, i) => {
    const li = document.createElement("li");
    const knapp = document.createElement("button");
    knapp.textContent = "✕";
    knapp.setAttribute("aria-label", "Ta bort " + ratt);
    knapp.onclick = () => { ratter = taBort(ratter, i); visa(); };
    li.append(ratt, knapp);
    return li;
  }));
}

$("slumpa").onclick = () => {
  const val = valjRatt(ratter, $("resultat").textContent);
  $("resultat").textContent = val || "Lägg till en rätt först";
};

$("form").onsubmit = e => {
  e.preventDefault();
  ratter = laggTill(ratter, $("ny").value);
  $("ny").value = "";
  visa();
};

visa();
