// Svenska helgdagar för de egna demosidorna (mvp, mobil): röda dagar plus midsommar-, jul- och nyårsafton,
// som i praktiken är lediga. Google- och Cal-demon låter bli, de återskapar verktygen som de är.
// helgdag("2026-12-24") -> "julafton", vardag -> null.
function helgdag(datum) {
  const [y, m, d] = datum.split("-").map(Number);
  const md = m * 100 + d;
  const fasta = { 101: "nyårsdagen", 106: "trettondedag jul", 501: "första maj", 606: "nationaldagen",
    1224: "julafton", 1225: "juldagen", 1226: "annandag jul", 1231: "nyårsafton" };
  if (fasta[md]) return fasta[md];
  const vd = new Date(y, m - 1, d).getDay();
  if (vd === 5 && md >= 619 && md <= 625) return "midsommarafton";
  if (vd === 6 && md >= 620 && md <= 626) return "midsommardagen";
  if (vd === 6 && (md === 1031 || (md >= 1101 && md <= 1106))) return "alla helgons dag";
  // Påskdagen enligt den gregorianska påskformeln (Meeus), övriga räknas från den.
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, mm = Math.floor((a + 11 * h + 22 * l) / 451);
  const pask = new Date(y, Math.floor((h + l - 7 * mm + 114) / 31) - 1, ((h + l - 7 * mm + 114) % 31) + 1);
  const dagar = Math.round((new Date(y, m - 1, d) - pask) / 864e5);
  return { "-2": "långfredagen", 0: "påskdagen", 1: "annandag påsk", 39: "Kristi himmelsfärdsdag", 49: "pingstdagen" }[dagar] ?? null;
}
