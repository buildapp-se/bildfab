// Flödestester för demosidorna i en riktig webbläsare. Kör: node --test test/sidor.test.js
// Repot har inget package.json: playwright-core lånas från elwyn-dash/fabrik (eller en egen installation).
// Alla anrop besvaras härifrån, så inget går ut på nätet. Klockan börjar onsdag 9 december 2026 kl. 09.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { chromium } = (() => { try { return require("playwright-core"); } catch { return require("C:/dev/elwyn-dash/fabrik/node_modules/playwright-core"); } })();
const ROT = path.join(__dirname, "..");
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
let browser;
before(async () => { browser = await chromium.launch(); });
after(() => browser.close());

// Öppnar en sida med tom lagring. resa.min = restiden som tjänsten svarar, resa.vanta = ms innan svaret.
async function sida(t, url, { tid = "2026-12-09T09:00:00+01:00", resa = { min: 15, vanta: 0 } } = {}) {
  const c = await browser.newContext({ viewport: { width: 393, height: 852 }, timezoneId: "Europe/Stockholm", locale: "sv-SE" });
  t.after(() => c.close());
  await c.route("**/*", async (r) => {
    const u = new URL(r.request().url());
    if (u.host === "bildfab.test") {
      const f = path.join(ROT, u.pathname);
      return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: TYP[path.extname(f)] }) : r.fulfill({ status: 404 });
    }
    const min = resa.min;
    await new Promise((ok) => setTimeout(ok, resa.vanta));
    return r.fulfill({ json: u.host.includes("nominatim") ? [{ lat: "63.8", lon: "20.2", display_name: "x" }]
      : { code: "Ok", routes: [{ duration: min * 60, distance: 12345 }] } }).catch(() => {}); // sidan kan ha hunnit laddas om
  });
  const p = await c.newPage();
  const fel = [];
  p.on("pageerror", (e) => fel.push(e.message));
  t.after(() => assert.deepEqual(fel, [], "JS-fel på sidan"));
  await p.clock.install({ time: new Date(tid) });
  await p.goto("http://bildfab.test/" + url);
  return p;
}
const vantaText = (p, sel, re) => p.waitForFunction(([s, k]) => new RegExp(k).test(document.querySelector(s)?.textContent), [sel, re.source], { timeout: 5000 });
const fokus = (p) => p.evaluate(() => document.activeElement.textContent.trim());
const fyll = async (p, falt) => { for (const [n, v] of Object.entries(falt)) await p.fill(`[name=${n}]`, v); };

// ---------- restid ----------
test("mobil: ny adress släpper den gamla restiden direkt, och en omladdning räknar om", async (t) => {
  const resa = { min: 15, vanta: 0 };
  const p = await sida(t, "mobil/app.html", { resa });
  await p.fill("#adress", "Björkvägen 4, Umeå");
  await vantaText(p, "#restid", /15 min enkel/);
  Object.assign(resa, { min: 95, vanta: 60000 });
  await p.fill("#adress", "Torget 1, Åsele");
  assert.match(await p.textContent("#tot"), /Restid t\/r–/);
  Object.assign(resa, { vanta: 0 });
  await p.reload();
  assert.equal(await p.inputValue("#adress"), "Torget 1, Åsele");
  await vantaText(p, "#restid", /95 min enkel/);
});

test("mvp: ny adress släpper den gamla restiden direkt, och en omladdning räknar om", async (t) => {
  const resa = { min: 10, vanta: 0 };
  const p = await sida(t, "mvp/index.html", { resa });
  await p.locator("label.card").first().click();
  await p.click("#fwd");
  await p.fill("[name=adress]", "Björkvägen 4");
  await vantaText(p, "#est", /10 min enkel/);
  Object.assign(resa, { min: 95, vanta: 60000 });
  await p.fill("[name=adress]", "Torget 1");
  assert.match(await p.textContent("#est"), /Restid t\/r\s*–/);
  assert.match(await p.textContent("#est"), /Räknar restid/);
  Object.assign(resa, { vanta: 0 });
  await p.reload();
  await vantaText(p, "#est", /95 min enkel/);
});

// ---------- mobil ----------
const mobilTid = async (p) => { await p.fill("#adress", "Björkvägen 4, Umeå"); await vantaText(p, "#restid", /15 min enkel/); await p.locator("[data-tid]").first().click(); };
const ANNA = { namn: "Anna-Karin Wallström-Öhman", firma: "Fastighetsbyrån", epost: "anna@example.se", telefon: "070 123 45 67" };

test("mobil: vald tid ligger kvar när adressen rättas, men inte när en annan dag valts under tiden", async (t) => {
  const resa = { min: 5, vanta: 0 };
  const p = await sida(t, "mobil/app.html", { tid: "2026-12-07T09:00:00+01:00", resa });
  // jobbet 10:00-12:30 med 5 min resa: 13:00 ryms med 5 min resa men inte med de 30 som antas medan restiden räknas
  await p.evaluate(() => { S.bokningar[0].restid = { min: 5, km: 1 }; });
  await p.click("[data-paket=lgh]");
  await p.fill("#adress", "Bjorkvagen 4, Umeå");
  await vantaText(p, "#restid", /5 min enkel/);
  const valj = async () => { await p.click("[data-dag='2026-12-09']"); await p.click("[data-tid='780']"); };
  const val = () => p.evaluate(() => [M.datum, M.tid]);
  await valj();
  await p.fill("#adress", "Björkvägen 4, Umeå");
  await vantaText(p, "#restid", /5 min enkel/);
  assert.deepEqual(await val(), ["2026-12-09", 780]);
  await p.fill("#adress", "Björkvägen 5, Umeå");
  await p.click("[data-dag='2026-12-14']");
  await vantaText(p, "#restid", /5 min enkel/);
  assert.deepEqual(await val(), ["2026-12-14", null]);
  await valj();
  resa.min = 95;
  await p.fill("#adress", "Torget 1, Åsele");
  await vantaText(p, "#restid", /95 min enkel/);
  assert.equal((await val())[1], null, "tiden ryms inte med den nya resan");
});

test("mobil: ifyllda uppgifter räcker för att skicka, utan Spara först", async (t) => {
  const p = await sida(t, "mobil/app.html");
  await mobilTid(p);
  assert.ok(await p.isDisabled("#skicka"));
  await fyll(p, ANNA);
  await p.click("#skicka", { timeout: 3000 });
  assert.equal(await p.evaluate(() => S.bokningar.at(-1).namn), ANNA.namn);
  assert.equal(await fokus(p), "Villa / radhus", "fokus på den nya bokningen");
});

test("mobil: ändrade uppgifter som inte sparats följer med bokningen", async (t) => {
  const p = await sida(t, "mobil/app.html");
  await fyll(p, ANNA);
  await p.click("#profilform button");
  await mobilTid(p);
  await p.click("[data-act=redigera]");
  await p.fill("[name=telefon]", "070 999 99 99");
  await p.click("#skicka");
  assert.equal(await p.evaluate(() => S.bokningar.at(-1).telefon), "070 999 99 99");
});

test("mobil: ogiltig e-post stoppar Skicka med fel, inget bokas", async (t) => {
  const p = await sida(t, "mobil/app.html");
  await mobilTid(p);
  await fyll(p, { ...ANNA, epost: "anna@example" });
  await p.click("#skicka", { timeout: 3000 });
  assert.match(await p.textContent("#err"), /giltig e-post/);
  assert.equal(await p.evaluate(() => S.bokningar.length), 2);
});

test("mobil: halvifyllda uppgifter överlever kundbyte och omladdning", async (t) => {
  const p = await sida(t, "mobil/app.html");
  await p.fill("[name=namn]", ANNA.namn);
  await p.click("[data-kund=arkitekt]");
  assert.equal(await p.inputValue("[name=namn]"), ANNA.namn);
  await p.reload();
  assert.equal(await p.inputValue("[name=namn]"), ANNA.namn);
});

test("mobil: för lång resa förklaras i stället för 'Välj en annan dag'", async (t) => {
  const p = await sida(t, "mobil/app.html", { resa: { min: 183, vanta: 0 } });
  await p.fill("#adress", "Storgatan 1, Sundsvall");
  await vantaText(p, "#tider", /ryms inte på en arbetsdag/);
  assert.equal(await p.textContent("#skicka"), "Inga lediga tider");
  assert.ok(await p.evaluate(() => document.querySelector("#tider .none").offsetWidth === document.querySelector("#tider").clientWidth), "förklaringen får hela bredden");
  assert.equal(await p.getAttribute("#dagar", "tabindex"), "0", "dagraden går att rulla utan valbar dag");
});

test("mobil fotograf: Nej går att ångra, och glöms vid flikbyte", async (t) => {
  const p = await sida(t, "mobil/app.html?roll=fotograf");
  await p.click("[data-nej]");
  await p.click("[data-act=angranej]", { timeout: 3000 });
  assert.equal(await p.locator("[data-ja]").count(), 1);
  assert.equal(await fokus(p), "Nej");
  await p.click("[data-nej]");
  await p.click("[data-flik=kalender]");
  await p.click("[data-flik=forfragningar]");
  assert.equal(await p.locator("[data-ja]").count(), 1);
});

test("mobil: lediga tider hinner med resan, och krockar inte med andra jobb", async (t) => {
  const p = await sida(t, "mobil/app.html");
  const l = await p.evaluate(() => {
    S.bokningar = [{ status: "accepted", datum: "2026-12-14", start: 600, min: 90, restid: { min: 20 } }];
    return { tom: lediga(150, "2026-12-15", 45), jobb: lediga(90, "2026-12-14", 15), helg: lediga(90, "2026-12-12", 15), afton: lediga(90, "2026-12-24", 15), varsel: lediga(90, "2026-12-10", 15)[0] };
  });
  // 08:00 + 45 min -> 09:00 (första halvtimmen), sista 12:30 (12:30 + 2 h 30 + 45 min = 15:45)
  assert.deepEqual([l.tom[0], l.tom.at(-1)], [540, 750]);
  // jobbet 10:00-11:30 med 20 min resa håller 09:40-11:50: första starten efter är 12:30 (12:05 + upp till halvtimme)
  assert.equal(l.jobb[0], 750);
  assert.deepEqual([l.helg, l.afton], [[], []]);
  assert.equal(l.varsel, 570, "klockan är strax efter 09:00, 24 timmars varsel stänger 09:00 i morgon");
});

// ---------- cal ----------
const CAL = { namn: "Anna Wallström", epost: "anna@example.se", telefon: "070 123 45 67", adress: "Björkvägen 4, Umeå" };
test("cal: det ifyllda ligger kvar när kunden byter tid, och bokningen får det", async (t) => {
  const p = await sida(t, "cal/index.html#/t/villa");
  await p.locator("[data-act=valjtid]").first().click();
  await fyll(p, CAL);
  await p.click("text=Tillbaka");
  await p.locator("[data-act=valjtid]").nth(1).click();
  assert.equal(await p.inputValue("[name=namn]"), CAL.namn);
  await vantaText(p, "#restid", /15 min enkel/);
  await p.click("#bokform button[type=submit]");
  await vantaText(p, "h1", /Förfrågan skickad/);
  assert.equal(await fokus(p), "Förfrågan skickad");
  const b = await p.evaluate(() => S.bokningar.at(-1));
  assert.deepEqual([b.namn, b.restid.min, b.status], [CAL.namn, 15, "pending"]);
  await p.click("text=Boka en till tid");
  await p.locator("[data-act=valjtid]").first().click();
  assert.equal(await p.inputValue("[name=namn]"), "", "nästa bokning börjar tom");
});

test("cal: en förfrågan vars dag passerat går inte att svara på i inkorgen eller avboka", async (t) => {
  const p = await sida(t, "cal/index.html#/admin/inkorg", { tid: "2026-12-09T09:00:00+01:00" });
  assert.equal(await p.locator("[data-act=godkann]").count(), 1);
  await p.evaluate(() => { S.bokningar[1].datum = "2026-12-08"; render(); });
  assert.equal(await p.locator("[data-act=godkann], [data-act=avboj-start]").count(), 0);
  await p.evaluate(() => { location.hash = "#/b/b2"; });
  await vantaText(p, "h1", /fick inget svar/);
  assert.equal(await p.locator("[data-act=avboka-start]").count(), 0);
});

test("cal: Kommande sorteras på klockslag, även efter 16:40", async (t) => {
  const p = await sida(t, "cal/index.html");
  await p.evaluate(() => { S.bokningar = [1020, 540].map((start, i) => ({ ...S.bokningar[0], id: "s" + i, datum: "2026-12-14", start })); location.hash = "#/admin/kommande"; });
  await p.waitForSelector(".bk");
  assert.deepEqual((await p.locator(".bk .when > span:nth-child(2)").allTextContents()).map((s) => s.slice(0, 5)), ["09:00", "17:00"]);
});

test("mobil fotograf: Jobb sorteras på klockslag, även efter 16:40", async (t) => {
  const p = await sida(t, "mobil/app.html?roll=fotograf");
  await p.evaluate(() => { S.bokningar = [1020, 540].map((start, i) => ({ ...S.bokningar[0], id: "s" + i, datum: "2026-12-14", start })); spara(); });
  await p.click("[data-flik=kalender]");
  assert.deepEqual(await p.locator(".job .t").allTextContents(), ["09:00", "17:00"]);
});

// ---------- google ----------
const GOO = { fornamn: "Anna", efternamn: "Wallström", epost: "anna@example.se", telefon: "070 123 45 67", adress: "Björkvägen 4, Umeå" };
test("google: det ifyllda ligger kvar efter Avbryt, och bokningen får det", async (t) => {
  const p = await sida(t, "google/index.html");
  await p.locator("[data-act=valjtid]").first().click();
  await fyll(p, GOO);
  await p.click("[data-act=stangmodal]");
  await p.locator("[data-act=valjtid]").nth(1).click();
  assert.equal(await p.inputValue("[name=fornamn]"), "Anna");
  await vantaText(p, "#restid", /15 min enkel/);
  await p.click("#bokform button[type=submit]");
  await vantaText(p, "h1", /Du har bokat/);
  assert.equal(await fokus(p), "Du har bokat");
  const b = await p.evaluate(() => S.bokningar.at(-1));
  assert.deepEqual([b.fornamn, b.restid.min], ["Anna", 15]);
});

test("google Veckovy: tider före 07 och efter 18 ryms i rutnätet", async (t) => {
  const p = await sida(t, "google/index.html");
  await p.evaluate(() => {
    Object.assign(S.schema[5], { fran: "05:00", till: "21:00" });
    S.bokningar = [300, 1140].map((start, i) => ({ ...S.bokningar[0], id: "s" + i, datum: "2026-12-11", start }));
    location.hash = "#/kalender";
  });
  await p.waitForSelector(".ev");
  const utanfor = await p.evaluate(() => [...document.querySelectorAll(".ev, .open")].filter((e) => {
    const a = e.getBoundingClientRect(), k = e.parentElement.getBoundingClientRect();
    return a.top < k.top - 1 || a.bottom > k.bottom + 1;
  }).length);
  assert.equal(utanfor, 0);
  assert.equal(await p.locator(".hours span").count(), 16);
});

// ---------- lediga tider i cal och google ----------
test("cal: förfrågningar håller tiden med 30 min buffert, avböjda släpper den, blockerad dag är stängd", async (t) => {
  const p = await sida(t, "cal/index.html");
  const l = await p.evaluate(() => {
    const b = (status) => { S.bokningar = [{ typ: "lagenhet", status, datum: "2026-12-14", start: 600 }]; return lediga("lagenhet", "2026-12-14"); };
    const ut = { pending: b("pending"), rejected: b("rejected") };
    S.blockerade = ["2026-12-14"];
    return { ...ut, blockerad: lediga("lagenhet", "2026-12-14"), helg: lediga("lagenhet", "2026-12-12") };
  });
  // jobbet 10:00-11:30 plus buffert: 08:00 slutar 09:30 och ryms precis, nästa är 12:00, sista 14:30
  assert.deepEqual(l.pending, [480, 720, 750, 780, 810, 840, 870]);
  assert.equal(l.rejected.length, 14);
  assert.deepEqual([l.blockerad, l.helg], [[], []]);
});

test("google: längd plus buffert, max per dag, 24 h varsel och 60 dagars fönster", async (t) => {
  const p = await sida(t, "google/index.html");
  const l = await p.evaluate(() => {
    S.bokningar = [{ datum: "2026-12-14", start: 630, min: 120 }];
    const ut = { jobb: lediga("2026-12-14"), tom: lediga("2026-12-15"), varsel: lediga("2026-12-10"), fonster: [lediga("2027-02-05").length, lediga("2027-02-08").length] };
    S.maxPerDag = 1;
    return { ...ut, full: lediga("2026-12-14") };
  });
  assert.deepEqual(l.tom, [480, 630, 780]);
  assert.deepEqual(l.jobb, [480, 780]);
  assert.deepEqual(l.varsel, [630, 780]);
  assert.deepEqual(l.fonster, [2, 0], "dag 58 (fredag, kort dag) är öppen, dag 61 stängd");
  assert.deepEqual(l.full, []);
});

// ---------- skärmläsare ----------
test("valt paket, dag och tid i mobil och vald dag i cal sägs som valda, inte bara med färg", async (t) => {
  const p = await sida(t, "mobil/app.html");
  await mobilTid(p);
  await p.click("[data-paket=lgh]");
  const valda = await p.locator("[aria-pressed=true]").evaluateAll((l) => l.map((e) => Object.keys(e.dataset)[0] + ":" + e.classList.contains("on")));
  assert.deepEqual(valda, ["kund:true", "paket:true", "dag:true", "tid:true"]);
  const c = await sida(t, "cal/index.html#/t/villa");
  assert.equal(await c.locator(".month [aria-pressed=true]").count(), 1);
});

test("korta besked hamnar i en statusruta som fanns innan de kom", async (t) => {
  for (const [url, klick] of [["cal/index.html#/admin/obekraftade", "[data-act=godkann]"], ["google/index.html", "[data-act=aterstall]"]]) {
    const p = await sida(t, url);
    assert.equal(await p.locator("[role=status]:empty").count(), 1, url);
    await p.locator(klick).first().click();
    assert.equal(await p.locator("[role=status] .toast").count(), 1, url);
  }
  const p = await sida(t, "mobil/app.html");
  assert.equal(await p.locator("#pushyta[role=status]").count(), 1);
});

// ---------- mvp ----------
test("mvp: ett restidssvar som kommer efter Skicka hamnar inte i nästa förfrågan", async (t) => {
  const p = await sida(t, "mvp/index.html", { resa: { min: 95, vanta: 1500 } });
  await p.locator("label.card").first().click();
  await p.click("#fwd");
  await p.fill("[name=adress]", "Torget 1");
  await vantaText(p, "#restid", /Räknar restid/);
  await p.waitForTimeout(1000); // anropet är på väg
  await p.evaluate(() => { valdaDatum = ["2026-12-14"]; steg = 3; visaSteg(); });
  await fyll(p, { foretag: "Demomäklarna", namn: "Anna Öhman", epost: "anna@example.se" });
  await p.locator("[name=gdpr]").check();
  await p.click("#send");
  await vantaText(p, "#klar-ref", /BF-1042/);
  await p.waitForTimeout(3500);
  assert.equal(await p.textContent("#restid"), "");
  assert.equal(await p.evaluate(() => aktuellRestid), null);
});

test("mvp: hela förfrågan, fokus på tackrubriken och rätt kalenderfil", async (t) => {
  const p = await sida(t, "mvp/index.html");
  await p.locator("label.card").first().click();
  await p.click("#fwd");
  await fyll(p, { adress: "Björkvägen 4", yta: "260" });
  await p.click("#fwd");
  await p.locator(".day:not([disabled])").first().click();
  await p.locator("label.pill", { hasText: "Förmiddag" }).click();
  await p.click("#fwd");
  await fyll(p, { foretag: "Öhmans; Mäklare, AB", namn: "Anna Öhman", epost: "anna@example.se" });
  await p.locator("[name=gdpr]").check();
  await p.click("#send");
  await vantaText(p, "#klar-ref", /BF-1042/);
  await p.waitForFunction(() => document.activeElement.matches("#view-klar h1"), null, { timeout: 3000 });
  await p.click("text=Se den i fotografvyn");
  await p.locator("[data-ref='BF-1042'] [data-a=bekrafta]").click();
  const ics = await p.evaluate(() => icsText(laddaBokningar()[0], new Date("2026-12-09T08:00:00Z")).replace(/\r\n /g, ""));
  const dag = (await p.evaluate(() => laddaBokningar()[0].valtDatum)).replaceAll("-", "");
  // Bostad 1,5 h + två påbörjade 100 kvm över 150 = 2,5 h
  assert.ok(ics.includes(`DTSTART;TZID=Europe/Stockholm:${dag}T090000\r\nDTEND;TZID=Europe/Stockholm:${dag}T113000\r\n`), ics);
  assert.ok(ics.includes("SUMMARY:Foto: Öhmans\\; Mäklare\\, AB (BF-1042)\r\n"), ics);
});

// ---------- kvotbatch 2026-12-26 ----------
// En flik till i samma webbläsare, med samma lagring och klocka.
const flikTill = async (p, url) => { const q = await p.context().newPage(); await q.goto("http://bildfab.test/" + url); return q; };

test("mvp: Google-länken bär inte portkod, fritext eller kontaktuppgifter, .ics gör det", async (t) => {
  const p = await sida(t, "mvp/index.html");
  const [lank, ics] = await p.evaluate(() => {
    const b = { ...demoData()[1], ref: "BF-9", tilltrade: "Portkod 4711", ovrigt: "Larm 9876", telefon: "070 123 45 67", epost: "anna@example.se" };
    return [decodeURIComponent(googleLank(b).replaceAll("+", " ")), icsText(b).replace(/\r\n /g, "")];
  });
  for (const hemligt of ["4711", "9876", "070 123 45 67", "anna@example.se", "Erik Demo"]) assert.ok(!lank.includes(hemligt), hemligt + " i " + lank);
  assert.match(lank, /Restid|Tidsfönster/);
  assert.match(lank, /BF-9/);
  assert.ok(ics.includes("Portkod 4711") && ics.includes("070 123 45 67"), ics);
});

test("mvp: förfrågan finns i fotografvyn även när lagringen är full", async (t) => {
  const p = await sida(t, "mvp/index.html");
  await p.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); }; });
  await p.locator("label.card").first().click();
  await p.evaluate(() => { form.adress.value = "Björkvägen 4"; valdaDatum = ["2026-12-14"]; steg = 3; visaSteg(); });
  await fyll(p, { foretag: "Demomäklarna", namn: "Anna Öhman", epost: "anna@example.se" });
  await p.locator("[name=gdpr]").check();
  await p.click("#send");
  await vantaText(p, "#klar-ref", /BF-1042/);
  await p.click("text=Se den i fotografvyn");
  await p.locator("[data-ref='BF-1042'] [data-a=avboj]").click({ timeout: 3000 });
  await vantaText(p, "[data-ref='BF-1042'] .tag", /Avböjd/);
});

test("mvp: en inaktuell flik ändrar inte en förfrågan som redan är besvarad", async (t) => {
  const p = await sida(t, "mvp/index.html#fotograf");
  const q = await flikTill(p, "mvp/index.html#fotograf");
  await p.locator("[data-ref='BF-1041'] [data-a=bekrafta]").click();
  const status = () => p.evaluate(() => laddaBokningar().find((b) => b.ref === "BF-1041").status);
  await q.locator("[data-ref='BF-1041'] [data-a=avboj]").click();
  assert.equal(await status(), "bekraftad");
  assert.equal(await q.textContent("[data-ref='BF-1041'] .tag"), "Bekräftad", "kortet visar den nya statusen");
  await q.locator("[data-ref='BF-1041'] [data-a=angra]").click();
  assert.equal(await status(), "ny", "med rätt status går det");
});

test("mobil: när vald dag stängs följer klockslaget inte med till en annan dag", async (t) => {
  const p = await sida(t, "mobil/app.html");
  const q = await flikTill(p, "mobil/app.html?roll=fotograf");
  await fyll(p, ANNA);
  await p.fill("#adress", "Björkvägen 4, Umeå");
  await vantaText(p, "#restid", /15 min enkel/);
  await p.click("[data-dag='2026-12-15']");
  await p.click("[data-tid='600']");
  assert.ok(await p.isEnabled("#skicka"));
  await q.evaluate(() => { S = ladda(); S.ledigt = [{ fran: "2026-12-15", till: "2026-12-15" }]; spara(); });
  await p.waitForFunction(() => M.datum !== "2026-12-15", null, { timeout: 5000 });
  assert.equal(await p.evaluate(() => M.tid), null);
  assert.equal(await p.textContent("#skicka"), "Välj dag och tid");
});

test("mobil: en orörd flik skriver inte över en annan fliks utkast", async (t) => {
  const p = await sida(t, "mobil/app.html");
  const q = await flikTill(p, "mobil/app.html");
  const r = await flikTill(p, "mobil/app.html?roll=fotograf");
  await q.fill("#adress", "Björkvägen 4, Umeå");
  await q.fill("[name=namn]", ANNA.namn);
  await r.evaluate(() => { S = ladda(); S.ledigt = [{ fran: "2026-12-15", till: "2026-12-15" }]; spara(); });
  await p.waitForFunction(() => S.ledigt, null, { timeout: 5000 });
  await q.reload();
  assert.equal(await q.inputValue("#adress"), "Björkvägen 4, Umeå");
  assert.equal(await q.inputValue("[name=namn]"), ANNA.namn);
  await q.click("[data-kund=arkitekt]");
  await q.reload();
  assert.equal(await q.getAttribute("[data-kund=arkitekt]", "aria-pressed"), "true", "egna val sparas fortfarande");
});

test("google: ändrad längd medan rutan är öppen måste ses innan bokningen går igenom", async (t) => {
  const p = await sida(t, "google/index.html");
  const q = await flikTill(p, "google/index.html#/installningar");
  await p.click("[data-act=vecka][data-d='1']"); // hel ledig vecka: 08:00 finns för båda längderna
  await p.locator("[data-act=valjtid][data-t='480']").first().click();
  await fyll(p, GOO);
  assert.match(await p.textContent("#modal .when"), /08:00–10:00/);
  await q.selectOption("[data-set=min]", "60");
  await p.waitForFunction(() => S.min === 60);
  await p.click("#bokform button[type=submit]");
  assert.match(await p.textContent("#err"), /Bokningens längd har ändrats/);
  assert.match(await p.textContent("#modal .when"), /08:00–09:00/);
  assert.equal(await p.evaluate(() => S.bokningar.length), 1);
  await p.click("#bokform button[type=submit]");
  await vantaText(p, "h1", /Du har bokat/);
  assert.equal(await p.evaluate(() => S.bokningar.at(-1).min), 60);
});

test("google: veckopilen når hela 60-dagarsfönstret", async (t) => {
  const p = await sida(t, "google/index.html", { tid: "2026-12-26T12:00:00+01:00" });
  assert.equal(await p.evaluate(() => lediga("2027-02-22").length), 3);
  for (let i = 0; i < 12 && await p.isEnabled("[data-act=vecka][data-d='1']"); i++) await p.click("[data-act=vecka][data-d='1']");
  assert.equal(await p.locator("[data-act=valjtid][data-d='2027-02-22']").count(), 3);
  assert.equal(await p.evaluate(() => V.vecka), 9, "och inte längre");
});

test("google Veckovy: en bokning i en annan vecka visas inte och går inte att ta bort", async (t) => {
  const p = await sida(t, "google/index.html#/kalender");
  await p.click(".ev");
  assert.equal(await p.locator("[data-act=fotoavboka]").count(), 1);
  await p.click("[data-act=kalvecka][data-d='1']");
  assert.equal(await p.locator("[data-act=fotoavboka]").count(), 0);
});
