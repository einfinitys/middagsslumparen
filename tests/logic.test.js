const assert = require("node:assert");
const { valjRatt, laggTill, taBort, sakerLank, andra } = require("../public/logic.js");

// valjRatt
assert.strictEqual(valjRatt([], "x"), null);
assert.strictEqual(valjRatt(["A"], "A"), "A");
assert.strictEqual(valjRatt(["A", "B"], "A", () => 0), "B");
assert.strictEqual(valjRatt(["A", "A"], "A", () => 0), "A");
for (let i = 0; i < 50; i++) assert.notStrictEqual(valjRatt(["A", "B", "C"], "B"), "B");

// laggTill
assert.deepStrictEqual(laggTill(["A"], "  B "), ["A", "B"]);
assert.deepStrictEqual(laggTill(["A"], "   "), ["A"]);

// taBort
assert.deepStrictEqual(taBort(["A", "B", "C"], 1), ["A", "C"]);
assert.deepStrictEqual(taBort(["A"], 5), ["A"]);

// sakerLank
assert.strictEqual(sakerLank("  "), "");
assert.strictEqual(sakerLank("example.com/tacos"), "https://example.com/tacos");
assert.strictEqual(sakerLank("http://example.com/a"), "http://example.com/a");
assert.strictEqual(sakerLank("javascript:alert(1)"), null);
assert.strictEqual(sakerLank("data:text/html,hej"), null);
assert.strictEqual(sakerLank("inte en länk"), null);

// andra
const bas = { ratter: ["A"], recept: {} };
assert.deepStrictEqual(andra(bas, { typ: "laggTill", namn: " B " }).ratter, ["A", "B"]);
assert.deepStrictEqual(andra(bas, { typ: "laggTill", namn: "A" }).ratter, ["A"]);
const med = andra(bas, { typ: "recept", ratt: "A", text: "Koka", lank: "" });
assert.strictEqual(med.recept.A.text, "Koka");
assert.deepStrictEqual(andra(med, { typ: "taBort", namn: "A" }), { ratter: [], recept: {} });
assert.deepStrictEqual(andra(med, { typ: "taBort", namn: "finns inte" }), med);
assert.strictEqual(andra(med, { typ: "flytta", ratter: ["A"], recept: { A: { text: "Ny" } } }).recept.A.text, "Koka");
assert.throws(() => andra(bas, { typ: "recept", ratt: "A", lank: "javascript:alert(1)" }));
assert.throws(() => andra(bas, { typ: "laggTill", namn: "__proto__" }));
assert.throws(() => andra(bas, { typ: "annat" }));
assert.deepStrictEqual(bas, { ratter: ["A"], recept: {} });

// bilder
const foto = andra(bas, { typ: "recept", ratt: "A", bildId: "1" });
assert.strictEqual(foto.recept.A.bild, "1");
assert.strictEqual(andra(foto, { typ: "recept", ratt: "A", text: "Koka" }).recept.A.bild, "1");
assert.deepStrictEqual(andra(foto, { typ: "recept", ratt: "A", bildId: null }).recept, {});
assert.strictEqual(andra(bas, { typ: "flytta", ratter: ["C"], recept: { C: { text: "x", bild: "påhittad" } } }).recept.C.bild, undefined);

console.log("Tester: OK");
