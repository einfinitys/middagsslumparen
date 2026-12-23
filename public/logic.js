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

if (typeof module !== "undefined") module.exports = { valjRatt, laggTill, taBort, sakerLank };
