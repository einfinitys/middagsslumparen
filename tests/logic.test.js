const assert = require("node:assert");
const { valjRatt, laggTill, taBort } = require("../public/logic.js");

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

console.log("Tester: OK");
