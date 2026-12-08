// Tester för helgdag.js. Kör: node --test test/
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const helgdag = new Function(fs.readFileSync(path.join(__dirname, "..", "helgdag.js"), "utf8") + "; return helgdag;")();

test("påskdagen faller rätt flera år", () => {
  for (const d of ["2019-04-21", "2024-03-31", "2025-04-20", "2026-04-05", "2027-03-28", "2038-04-25"]) assert.equal(helgdag(d), "påskdagen", d);
});

test("rörliga och fasta helgdagar 2026 och 2027", () => {
  const facit = {
    "2026-01-01": "nyårsdagen", "2026-01-06": "trettondedag jul", "2026-04-03": "långfredagen", "2026-04-06": "annandag påsk",
    "2026-05-01": "första maj", "2026-05-14": "Kristi himmelsfärdsdag", "2026-05-24": "pingstdagen", "2026-06-06": "nationaldagen",
    "2026-06-19": "midsommarafton", "2026-06-20": "midsommardagen", "2026-10-31": "alla helgons dag",
    "2026-12-24": "julafton", "2026-12-25": "juldagen", "2026-12-26": "annandag jul", "2026-12-31": "nyårsafton",
    "2027-03-26": "långfredagen", "2027-05-06": "Kristi himmelsfärdsdag", "2027-06-25": "midsommarafton", "2027-11-06": "alla helgons dag",
  };
  for (const [d, namn] of Object.entries(facit)) assert.equal(helgdag(d), namn, d);
});

test("vanliga dagar är inga helgdagar", () => {
  for (const d of ["2026-12-23", "2026-12-28", "2027-01-07", "2026-06-26", "2026-04-07", "2026-11-02", "2026-06-12"]) assert.equal(helgdag(d), null, d);
});
