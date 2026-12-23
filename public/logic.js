// Ren logik utan webbläsarkod, så att den går att testa i tests/.

// Väljer en slumpad rätt, helst en annan än den förra.
function valjRatt(ratter, forra, slump) {
  slump = slump || Math.random;
  if (!ratter.length) return null;
  let kandidater = ratter.length > 1 ? ratter.filter(r => r !== forra) : ratter;
  if (!kandidater.length) kandidater = ratter;
  return kandidater[Math.floor(slump() * kandidater.length)];
}

// Lägger till en rätt sist. Tomma namn ignoreras.
function laggTill(ratter, namn) {
  const rent = String(namn).trim();
  return rent ? [...ratter, rent] : ratter;
}

// Tar bort rätten på given plats.
function taBort(ratter, index) {
  return ratter.filter((_, i) => i !== index);
}

// Gör i ordning en receptlänk. Tom text ger "", otillåtna länkar ger null.
// Bara http och https släpps igenom, så att en länk inte kan köra kod.
function sakerLank(text) {
  let lank = String(text).trim();
  if (!lank) return "";
  if (!/^[a-z][a-z0-9+.-]*:/i.test(lank)) lank = "https://" + lank;
  try {
    const url = new URL(lank);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch (e) {
    return null;
  }
}

// Gör en ändring i den gemensamma listan. data = { ratter: [], recept: {} }
// Ger tillbaka en ny lista, eller kastar ett fel med en förklaring.
function andra(data, andring) {
  let ratter = [...data.ratter];
  const recept = { ...data.recept };
  const namnet = v => {
    const rent = String(v || "").trim();
    if (rent.length > 100 || rent === "__proto__") throw new Error("Namnet går inte att använda.");
    return rent;
  };
  // bildId: en sträng byter bild, null tar bort den, inget alls behåller den.
  const sparaRecept = (ratt, r, bildId) => {
    const text = String((r && r.text) || "").trim();
    const lank = sakerLank((r && r.lank) || "");
    if (lank === null) throw new Error("Länken ser inte rätt ut.");
    if (text.length > 5000 || lank.length > 1000) throw new Error("Receptet är för långt.");
    const bild = bildId === undefined ? (Object.hasOwn(recept, ratt) && recept[ratt].bild) : bildId;
    if (text || lank || bild) recept[ratt] = bild ? { text, lank, bild } : { text, lank };
    else delete recept[ratt];
  };
  const nyRatt = v => {
    const namn = namnet(v);
    if (namn && !ratter.includes(namn)) ratter = laggTill(ratter, namn);
    return namn;
  };

  if (andring.typ === "laggTill") {
    nyRatt(andring.namn);
  } else if (andring.typ === "taBort") {
    ratter = taBort(ratter, ratter.indexOf(andring.namn));
    if (!ratter.includes(andring.namn)) delete recept[andring.namn];
  } else if (andring.typ === "recept") {
    if (!ratter.includes(andring.ratt)) throw new Error("Rätten finns inte längre.");
    sparaRecept(andring.ratt, andring, andring.bildId);
  } else if (andring.typ === "flytta") {
    // Lägger bara till det som saknas, skriver aldrig över.
    for (const v of Array.isArray(andring.ratter) ? andring.ratter : []) {
      const namn = nyRatt(v);
      if (namn && !Object.hasOwn(recept, namn) && andring.recept && Object.hasOwn(andring.recept, namn)) sparaRecept(namn, andring.recept[namn]);
    }
  } else {
    throw new Error("Okänd ändring.");
  }
  if (ratter.length > 200) throw new Error("Listan är full.");
  return { ratter, recept };
}

if (typeof module !== "undefined") module.exports = { valjRatt, laggTill, taBort, sakerLank, andra };
