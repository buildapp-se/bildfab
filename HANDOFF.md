---
schemaVersion: 1
status: done
currentGoal: "Avslutat 2026-12-28, inte längre aktuellt. Demosidorna ligger kvar på https://buildapp.se/bildfab/."
nextAction: "Inget, projektet är avslutat."
blockers: []
reviewedAt: 2026-12-28
---
**2026-12-28, avslutat.** Patrik: inte längre aktuellt. Texten nedan är historik, inget väntar på svar från Bildfab. Ingen kodändring.

# Handoff

**Läge:** publicerat på https://buildapp.se/bildfab/ (noindex). Mobildemon verifierad live: bokning, pling, ja, bekräftelse-pling. Övriga sidor laddar utan JS-fel.

**Nästa:** Patrik frågar Bildfab om fotografen måste godkänna varje bokning. Nej: Google Kalender (de har Workspace). Ja: Cal.com. Restid som styr tider: bygga själv. Startsidan är omskriven efter den frågan.

**Lokalt:** `uv run --no-project python -m http.server 8765` i repot. Push som `Elwyndaz` (remote har användarnamnet), även när `gh` har ett annat konto aktivt.

**2026-11-24, buggjakt** (worktree `C:\dev\_wt\bildfab-1124h`, grenen `hunt/2026-11-24`, klar): alla sidor provade i 390 och 1440 px (inga JS-fel, ingen sidledsscroll). Fem fel i mvp-formuläret rättade, se BACKLOG. Webbläsarens bakåtknapp mitt i mvp-flödet lämnar sidan (stegen ligger inte i historiken), men utkastet gör att inget tappas när man kommer tillbaka. Google- och Cal-demon: okänd boknings-id vid omladdning hanteras redan.

**2026-11-24, djuppass** (worktree `C:\dev\bildfab-deep-1124`, grenen `deep/2026-11-24`, pushad till main):
- Fyra backlogpunkter i Google- och Cal-demon rättade, se BACKLOG "Rättat 2026-11-24". Verifierat med jsdom-skript före och efter, restidstesterna 14 av 14.
- Mutationstest: inget nytt. `restid.js` är enda testbara källan (98,51 %, den överlevande ekvivalent); sidskripten ligger inline i HTML.
- Kvar för Patrik: `uppskattadTid()`-timmarna och skärmdumpar från riktiga konton. Restid mellan jobb i mobil: medvetet tak, se BACKLOG.
- En lokal server i bakgrunden stoppades av auto-läget, så sidorna provades i jsdom och live efter deploy, inte lokalt i webbläsare.
- UX-granskning (ux-audit, fortsättning samma dag): skriptet med `--interact` på alla sex sidor, 6 av 8 på live före, 7 av 8 lokalt efter. Rättat: tryckytor 44 px, utkast i mobil, sidledsscroll i mvp Fotografvy (se BACKLOG). Skärmdumpar 390 och 1440 px: ingen sidledsscroll, inga JS-fel. Granskning: Goal-Gradient ok (mvp steg 01 till 04, mobil numrerade steg), Peak-End ok (bekräftelse-pling, kvitto), Jakob ok (logga och "Alla alternativ" tillbaka). Smak, lämnat: "TOTAL TID 2 h 30 min" radbryts i mobilens summering i 390 px.

**2026-11-04, backlog** (grenen `claude/backlog-2026-11-04` ovanpå förbättringsgrenen, PR #4, mergad 2026-11-04):
- mvp `.ics`: VTIMEZONE, radvikning vid 75 oktetter, restid och tidsfönster i beskrivningen (även Google-länken), Flexibelt blir heldagshändelse.
- cal: räknarbadgen och menyn i mobil-admin (menyn var 110 till 185 px hög), Obekräftad-badgens färg skrevs över (4,34:1), rubriknivåer.
- Google och Cal: landmärken (header, main, nav), namn på alla formulärfält i fotografvyn, händelsefärg #0277bd (4,8:1) och Workspace-märket #a15700.
- mobil: innehållet i `main`.

axe (WCAG 2.x A/AA och best practice) 0 fynd i Google- och Cal-demons alla vyer och på mobil, i 390 och 1280 px. Kvar, moderate: `heading-order` och `region` på startsidan, mvp och `mobil/app.html`. Ingen testsvit finns; `.ics` provad i Chromium med en påhittad bokning (längsta rad 75 oktetter). Inget deployat.

**2026-11-04, förbättringsrunda** (grenen `claude/forbattringar-2026-11-04`, PR #1, mergad 2026-11-04). Bara buggar och tillgänglighet, inget som ändrar vad demon visar:
- `restid.js`: ett svar som var på väg när adressen kortades eller ändrades skrev ändå restiden och skickade den till bokningen. Nu ogiltigförklaras det (backlogpunkten struken).
- `--muted` är `#6b6d7a` på startsidan, mvp och mobil (var `#808291`/`#82858f`, 3,3 till 3,8:1). Google- och Cal-demon orörda.
- Jämförelsetabellerna, flödesskissen och Google-demons veckovy har `tabindex="0"` och `role="region"`, så att de går att rulla med tangentbordet.

Verifierat lokalt i Chromium: axe-core färgkontrast och scrollable-region-focusable 0 fel på alla sidor (före: 34 och 4 element), inga JS-fel. Kvar enligt axe (moderate): `heading-order`, `region`/`landmark-one-main` i Google- och Cal-demon. Restidstjänsterna gick inte att nå från sessionen, så restiden är provad med fejkade svar. Inget deployat.

**2026-11-04, mutationstest** (grenen `claude/mutation-2026-11-04`, PR #2, mergad 2026-11-04). Audit-kolumnen Mutation på `restid.js` med Stryker 10.1.1. Ny `test/restid.test.js` (node:test, låtsad fetch och timers, 14 tester). Poäng 0 % före (inga tester), 98,51 % efter; den överlevande är ekvivalent. Ingen produktionskod ändrad. Testet för kortad adress (rättat i PR #1) var todo och är ett vanligt test sedan mergen.

**2026-11-24, buggjakt 2** (worktree `C:\dev\_wt\bildfab-1124k`, grenen `hunt2/2026-11-24`): sidorna och flödena som första buggjakten inte gick igenom (google, cal, mobil, startsidan, tomma lägen, okända id, nätfel, andra besöket med sparad data). Åtta fel rättade, se BACKLOG "buggjakt 2". Inga tjänstearbetare finns, så inget cacheproblem att pröva. Mutationstestet är inte omkört efter ändringen i `restid.js` (98,51 % gäller koden före).

**2026-11-25, fart, tillgänglighet och metadata** (worktree `C:\dev\_wt\bildfab-1125s`, borttagen efter push, grenen `speed/2026-11-25`, pushad till main som `851e34d`, live verifierad, klar): se BACKLOG "Rättat 2026-11-25". Mätskripten (Playwright och axe-core 4.14.0 från aifabriken) ligger utanför repot. Kvar: CLS 0,229 på mobil/ i 390 px, smakfråga i BACKLOG P3. Fetstil visar nu typsnittets riktiga vikt 700; tidigare laddades bara 400 och 500, så webbläsaren gjorde fetstilen själv.

**2026-11-25, scenariojakt** (worktree `C:\dev\_wt\bildfab-1125c`, grenen `scen/2026-11-25`): tre fel rättade, se BACKLOG "scenariojakt". Skripten ligger i `%TEMP%\aifabriken-lanes\scen-bildfab\` (s1 två flikar, s2 vecka, s3 uppgradering, s4 volym, s5 bredd), lokalt mot `http.server`. Inga kodpunkter parkerade för batch 8: typsnitten var redan egna, CLS på mobil/ är en smakfråga.

**2026-11-25, P3-pass** (worktree `C:\dev\_wt\bildfab-1125p`, grenen `p3/2026-11-25`, borttagen efter push): ingen öppen P3-punkt gick att bygga utan Patrik eller Bildfab. `uppskattadTid()` kräver Bildfabs timmar, restid mellan jobb är ett beslutat tak till Worker-bygget, skärmdumparna kräver inloggning i riktiga konton och CLS på mobil/ är en smakfråga. Ingen kod ändrad.

**2026-11-25, webbläsarpass** (worktree `C:\dev\_wt\bildfab-1125x`, grenen `xb/2026-11-25`, borttagen efter push): flödena i WebKit (Playwright, iPhone 13-profil) och Firefox 1440 px jämförda med Chromium, se BACKLOG "webbläsarpass". Ingen skillnad mellan motorerna; två iPhone-fel rättade (fält under 16 px, Skicka-raden över flikraden). Skripten `xb.js` och `ios.js` ligger i `%TEMP%\aifabriken-lanes\xb-bildfab\`. Ingen riktig iPhone provad.

**2026-11-25, inställningspass** (worktree `C:\dev\_wt\bildfab-1125t`, grenen `prefs/2026-11-25`): mörkt läge, reducerad rörelse, 200 % zoom i 1280 och 390 px, kontrastläge och svensk text på alla sidor, se BACKLOG "inställningspass". Skripten `prefs.js` och `text.js` ligger i `%TEMP%\aifabriken-lanes\prefs-bildfab\`, lokalt mot `http.server`. Inget mörkt läge finns och inget lades till. Kvar: mobil/ vid 200 % zoom i 390 px (smakfråga, P3). Pushad till main som `ef8e512`; Pages-deployen föll två gånger på GitHubs serverfel (500 och 502 vid "Creating Pages deployment"), så ändringen var inte live 17:16. Nästa push eller en ny körning av `pages-build-deployment` publicerar den.

**2026-12-08, nattpass** (worktree `C:\dev\_wt\bildfab-1208o`, grenen `natt3/2026-12-08`): inga agentbara punkter i BACKLOG (alla P3 kräver Bildfab, inloggning eller smakval). Två fel i mvp Fotografvy hittade med låtsad klocka och rättade, se BACKLOG "nattpass". Live låg kvar på den senaste lyckade Pages-deployen (2026-11-25 12:05), före prefs-passet, för de tre senare föll; den här pushen publicerar även prefs-ändringarna.

**2026-12-08, nattpass, helgdagar** (worktree `C:\dev\_wt\bokningssystem-1208o`, grenen `natt3/2026-12-08`): ingen öppen backlogpunkt gick att bygga utan Patrik (alla P3 kräver Bildfab, inloggning eller ett smakval). Hittat genom att köra sidorna med låtsad klocka 22 december: röda dagar gick att boka i mvp och mobil. Rättat med `helgdag.js`, se BACKLOG "helgdagar". Skripten `helg.js` och `smoke.js` ligger i `%TEMP%\aifabriken-lanes\natt3-bokningssystem\`. En parallell session med samma grennamn (worktree `bildfab-1208o`, ovan) pushade först; den här ligger ovanpå.

**2026-12-08, nattpass 6** (worktree `C:\dev\_wt\bildfab-1208r`, grenen `natt6/2026-12-08`): inga agentbara punkter i BACKLOG (alla P3 kräver Bildfab, inloggning eller smakval). Mäklarflödet i mobil kört med låtsad klocka kring jul: tre fel rättade, se BACKLOG "nattpass 6". Skripten `mobil.js` och `smoke.js` ligger i `%TEMP%\aifabriken-lanes\natt6-bildfab\`.

**2026-12-09, nattpass 8** (worktree `C:\dev\_wt\bildfab-1209b`, grenen `natt8/2026-12-09`): inga agentbara punkter i BACKLOG (alla P3 kräver Bildfab, inloggning eller smakval). Svep i 360 och 390 px i Chrome och WebKit utan fynd. Fotografens Mina tider i mobil kört med låtsad klocka: tre fel rättade, se BACKLOG "nattpass 8". Skripten ligger i `%TEMP%\aifabriken-lanes\natt8-bildfab\`.

**2026-12-09, nattpass 10** (worktree `C:\dev\_wt\bildfab-1209d`, grenen `natt10/2026-12-09`): inga agentbara punkter i BACKLOG (alla P3 kräver Bildfab, inloggning eller smakval). Tangentbordspass i Chrome, WebKit och Firefox: Google-demons bokningsruta är en inbyggd dialog, fokus följer med vid omritning i google, cal och mobil, och mvp flyttar fokus till stegets rubrik. Se BACKLOG "nattpass 10". Skripten ligger i `%TEMP%\aifabriken-lanes\natt10-bildfab\`.

**2026-12-09, nattpass 14** (worktree `C:\dev\_wt\bildfab-1209h`, grenen `natt14/2026-12-09`): inga agentbara punkter i BACKLOG (alla P3 kräver Bildfab, inloggning eller smakval). Tomma lägen och fellägen: tom och blockerad lagring, offline, hängande restid, extrema värden. Fyra fel rättade i mvp, google och cal, se BACKLOG "nattpass 14". Gränsen 100 000 kvm i mvp är agentens val. Skripten ligger i `%TEMP%\aifabriken-lanes\natt14-bildfab\`.

**2026-12-23, användarpass** (worktree `C:\dev\_wt\bildfab-1223l`, grenen `kvot4/2026-12-23`, klar): demosidorna använda som kund och fotograf, och all källkod läst. Elva fel rättade, se BACKLOG "användarpass". Nytt: `test/sidor.test.js` kör sidornas flöden i webbläsare, se Tester i CONTEXT; sidskripten hade inga tester i repot förut. `restid.js` ändrad, så `?v=2026-12-23`. Mutationstestet är inte omkört efter ändringen i `restid.js`. Pushad till main som `acf12f5` och live verifierad (Sundsvall: 209 min enkel väg från de riktiga tjänsterna, förklaringen visas). Inte prövat: riktig telefon, och ingen oberoende granskning av diffen (inget Agent-verktyg i sessionen). Skripten ligger i `%TEMP%\aifabriken-lanes\kvot4-bildfab\`.

**2026-12-23, round 5 review** (worktree `C:\dev\_wt\bildfab-1223r`, grenen `kvot5/2026-12-23`, borttagen efter push, klar): oberoende granskning av användarpasset ovan. Två fel i mobil rättade, se BACKLOG "round 5 review". Granskat utan fynd: `restid.js`, cal, google, mvp, utkast sparade före dagens ändringar (mobil), de ändrade testerna. Inget återställt. Inte prövat: riktig telefon, och WebKit och Firefox efter rättningen. Skripten ligger i `%TEMP%\aifabriken-lanes\kvot5-bildfab\`.

**2026-12-26, kvotbatch** (worktree `C:\dev\_wt\bildfab-1226c`, grenen `kvot/2026-12-26`, borttagna efter push, klar): tolv fynd från en läsande Codex-granskning, alla reproducerade. Tio rättade, se BACKLOG "kvotbatch", och två (tidszon och sommartid) lagda i P3 till Worker-bygget. `restid.js` ändrad, så `?v=2026-12-26`. Mutationstestet är inte omkört efter ändringen i `restid.js`. Inte prövat: riktig telefon, WebKit och Firefox.
