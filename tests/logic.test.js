const assert = require("node:assert");
const { valjRatt, laggTill, taBort, sakerLank } = require("../public/logic.js");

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

console.log("Tester: OK");
