// Kör: node scripts/check.js  (ska passera innan något pushas)
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..");
let fel = 0;
const ok = t => console.log("OK   " + t);
const bad = t => { console.log("FEL  " + t); fel++; };

// 1. wrangler.jsonc pekar på en mapp som finns
try {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, "wrangler.jsonc"), "utf8"));
  const dir = path.join(root, cfg.assets.directory);
  fs.existsSync(path.join(dir, "index.html")) ? ok("wrangler.jsonc och public/index.html") : bad("index.html saknas i " + cfg.assets.directory);
} catch (e) { bad("wrangler.jsonc: " + e.message); }

// 2. Filer som index.html länkar till finns
const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
for (const [, f] of html.matchAll(/(?:src|href)="([^":]+)"/g)) {
  fs.existsSync(path.join(root, "public", f)) ? ok("länk: " + f) : bad("länk saknas: " + f);
}

// 3. JavaScript-filerna har ingen syntaxfel
for (const f of fs.readdirSync(path.join(root, "public")).filter(n => n.endsWith(".js"))) {
  try { new vm.Script(fs.readFileSync(path.join(root, "public", f), "utf8"), { filename: f }); ok("syntax: " + f); }
  catch (e) { bad("syntax i " + f + ": " + e.message); }
}

// Koden som körs hos Cloudflare (src/) har inga syntaxfel
for (const f of fs.readdirSync(path.join(root, "src")).filter(n => n.endsWith(".js"))) {
  try {
    require("node:child_process").execFileSync(process.execPath, ["--input-type=module", "--check"], { input: fs.readFileSync(path.join(root, "src", f)), stdio: ["pipe", "ignore", "pipe"] });
    ok("syntax: src/" + f);
  } catch (e) { bad("syntax i src/" + f + ": " + e.stderr); }
}

// 4. Testerna
for (const t of fs.readdirSync(path.join(root, "tests")).filter(n => n.endsWith(".test.js"))) {
  try { require(path.join(root, "tests", t)); ok("test: " + t); }
  catch (e) { bad("test " + t + ": " + e.message); }
}

console.log(fel ? `\n${fel} fel. Pusha inte.` : "\nAllt grönt.");
process.exit(fel ? 1 : 0);
