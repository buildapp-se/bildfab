# Backlog

Från granskningen 2026-10-28. P1 rättat samma dag.

## P3
- [ ] `[P3]` `uppskattadTid()` i mvp: stäm av timmarna med Bildfab.
- [ ] `[P3]` mobil: restid räknas via kontoret, inte mellan jobb. Medvetet tak (`ponytail:` i `mobil/app.html`): mellan jobb kräver ett OSRM-anrop per granne och dag mot en demotjänst med 1 anrop/s. Görs i Worker-bygget, inte i demon.
- [ ] `[P3]` Google- och Cal-demon är återskapade efter hjälpsidor, inte jämförda med riktiga konton. Skärmdumpar från ett riktigt konto skulle bekräfta utseendet.

- [ ] `[P3]` mobil/ i 390 px: CLS 0,229 (före och efter 2026-11-25). Länkarna i sidhuvudet radbryts från två till tre rader när Roboto Mono ersätter reservtypsnittet (Consolas i Chromium på Windows). Mätt bara i Chromium på Windows; i telefoner är reservtypsnittet ett annat och skiftet är inte mätt. Val: `font-display: optional` (inget skift, men reservtypsnitt vid första besöket på långsamt nät) eller reserverad höjd på raden. Smakfråga, lämnad.
- [ ] `[P3]` mobil/ vid 200 % zoom i 390 px (195 CSS px): 27 px sidledsscroll, för telefonramarna krymper aldrig under 60 % (249 px breda). Ett lägre golv gör texten i telefonerna mindre, vilket motverkar zoomen; `app.html` går att öppna direkt och har ingen sidledsscroll. Smakfråga, lämnad.

- [ ] `[P3]` mobil: Skicka går att trycka medan restiden räknas (upp till 20 s om tjänsterna hänger). Då antas 30 min enkel väg och fotografen ser "–" som restid tills hans app laddas om. Demotak: i Worker-bygget räknas restiden på servern före bokningen.

- [ ] `[P3]` google, cal, mobil: 24 timmars varsel och "i dag" räknas i besökarens tidszon, fast tiderna är svenska. Med webbläsaren i New York 9 december 13:30 svensk tid går 10 december 08:00 att boka i google (i Sverige: ingen tid den dagen). Samma rot: söndagen då sommartiden börjar går 02:00 att välja, om fotografen öppnat söndagsnatten. Demotak: i Worker-bygget räknas tiderna på servern i Europe/Stockholm.

## Rättat 2026-12-26, kvotbatch (grenen `kvot/2026-12-26`)
Fynd från en läsande Codex-granskning, reproducerade i Chromium med låtsade restidssvar. Varje rättning har ett test: nio nya eller ändrade föll på gammal kod, och tidsgränstestet faller när gränsen tas bort ur `restid.js` (det gamla gjorde det inte). Testerna 52 av 52. Skärmdumpar av mvp Fotografvy, google bokningsrutan och mobil i 393 och 1280 px: ingen sidledsscroll, inga JS-fel.
- mvp: "+ Google Kalender" skickade portkod, fritext och kundens namn, e-post och telefon i webbadressen. Nu står det "se förfrågan BF-..." i stället, och sidfoten säger vad som skickas vart. `.ics` har allt kvar, den stannar på datorn.
- mvp: med full eller blockerad lagring visades kvittot BF-1042 men förfrågan fanns inte i Fotografvy. Nu lever listan under besöket, som i de andra demona (inte efter omladdning).
- mvp: en inaktuell flik kunde avböja eller boka om en redan bekräftad förfrågan. Nu ritas listan om med rätt status och inget ändras.
- mobil: när vald dag stängdes flyttades valet till en annan dag med samma klockslag, redo att skickas. Nu måste tiden väljas igen.
- mobil: en orörd flik skrev över en annan fliks påbörjade bokning när fotografen ändrade sina tider. Nu sparas utkastet bara efter kundens egna ändringar.
- google: ändrades längden medan bokningsrutan var öppen blev bokningen en annan längd än den som visades. Nu visas den nya sluttiden och kunden får boka igen.
- google: veckopilen stannade efter åtta veckor, så de sista dagarna i 60-dagarsfönstret gick inte att nå från torsdag till söndag.
- google Veckovy: en vald bokning låg kvar med "Ta bort bokningen" när man bytte vecka. Nu visas den bara i sin egen vecka.
- restid: ett borttaget adressfält (byte Mäklare/Arkitekt) slog ändå upp adressen, så samma adress frågades två gånger. Nu inget anrop, och samma adress delar ett uppslag som är på väg.

## Rättat 2026-12-23, round 5 review (grenen `kvot5/2026-12-23`)
Oberoende granskning av användarpasset nedan: hela diffen från `5d16a3a`, och gammal och ny version körda bredvid varandra i Chromium med låtsade restidssvar, 393 och 1280 px. Två fel, båda införda samma dag, med test som faller utan rättningen. Testerna 42 av 42.
- mobil: vald tid försvann när adressen rättades. Medan restiden räknas antas 30 min resa, och en tid som bara ryms med kortare resa släpptes och kom inte tillbaka (demodatan: 13:00 samma dag som jobbet 10:00). Nu läggs den tillbaka när svaret kommit, om den ryms och ingen annan dag eller tid valts.
- mobil: "Jobbet och resan ryms inte på en arbetsdag" låg hopklämd i en tredjedel av bredden, sex rader i 393 px. Nu hela bredden, två rader.

## Rättat 2026-12-23, användarpass (grenen `kvot4/2026-12-23`)
Alla flöden i google, cal, mobil och mvp från första besöket till bokat, 393 och 1280 px, Chromium med låtsade restidssvar (inga nätanrop); tvåtelefonsidan även i WebKit och Firefox. `test/sidor.test.js` är ny: varje rättning har ett test som föll på gammal kod. Reglerna för lediga tider och mvp:s .ics-tider är provade genom att bryta koden på 14 ställen, alla 14 upptäcktes. Testerna 41 av 41. axe på 16 vyer i 393, 640 och 1280 px: inga JS-fel, ingen sidledsscroll; kvar är bara `label-content-name-mismatch` på mobilens dagknappar ("tor 10" läses "torsdag 10 december", avsett sedan nattpass 6).
- alla sidor: när adressen byttes låg den förra adressens restid kvar tills det nya svaret kom, och i mobil och mvp sparades den i utkastet: efter en omladdning visades 15 min till Åsele för gott, och det gick att boka på det. Nu släpps den direkt, sidan säger att restiden räknas, och en omladdning räknar om.
- mvp: ett restidssvar som kom efter Skicka hamnade i nästa, tomma förfrågan.
- mobil: ifyllda uppgifter som inte sparats med "Spara mina uppgifter" lät Skicka stå kvar på "Fyll i dina uppgifter", och en ändrad telefon som inte sparats gav en bokning med den gamla. Nu sparar Skicka dem. Det ifyllda försvann också vid byte Mäklare/Arkitekt och omladdning; nu ligger det kvar.
- mobil: när jobb plus resa är längre än arbetsdagen (Sundsvall, eller heldag med mer än 30 min resa) stod det "Välj en annan dag" fast alla dagar var stängda. Nu sägs varför, med länk till förfrågan med önskade datum.
- mobil fotograf: efter Nej gick det inte att komma tillbaka till Ja. Nu Avbryt, och flikbyte ångrar.
- cal, google: allt ifyllt försvann när kunden gick tillbaka för att byta tid, även när tiden hunnit bli upptagen. Nu ligger det kvar tills bokningen är gjord (inte efter omladdning).
- google, cal, mvp, mobil: efter bokning och vybyte hamnade fokus överst på sidan. Nu på den nya vyns rubrik.
- cal: inkorgen visade Godkänn och Avböj för en förfrågan vars dag passerat, och Avböj ledde till en tom lista. Kundens sida sa "Tiden är reserverad". Nu inga knappar och "Förfrågan fick inget svar".
- cal Kommande, mobil Jobb: tider från 16:40 sorterades före 09:00 samma dag (jämfördes som text).
- google Veckovy: tider före 07 ritades över dagrubrikerna och efter 18 utanför rutnätet. Nu växer rutnätet.
- mobil, cal, google: valt paket, dag och tid har `aria-pressed`, och korta besked och notiser läses upp.

## Rättat 2026-12-09, nattpass 14, tomma lägen och fellägen (grenen `natt14/2026-12-09`)
Headless Playwright (Chrome) lokalt mot `http.server`, 390 och 1440 px. Skripten i `%TEMP%\aifabriken-lanes\natt14-bildfab\`: `load.js` (alla sju vyer med tom lagring, blockerad lagring där `localStorage` kastar, och externa tjänster offline) inga JS-fel, före och efter. `natfel.js` (restid som hänger 12 s, och adressen tömd medan svaret är på väg) före 1 fynd, efter 0. `extrem2.js` före 10 fynd, efter 0. `lang.js` (300 tecken långa ord, emoji och HTML i alla fält i google, cal och mobil, offline) före 5 fynd, efter 0; ingen HTML tolkades, före och efter. `bild.js`: skärmdumpar av 13 vyer i 360, 390 och 1440 px med demodata oförändrade av radbrytningsändringen (två vyer skiftar mellan körningar även utan ändring). natt8:s `sweep.js` grön. Testerna 20 av 20.
- mvp: ett restidssvar som var på väg när adressen tömdes eller ändrades skrevs ändå in, så sammanfattningen visade restid för en tom adress. Nu ogiltigförklaras det, som i `restid.js` sedan 2026-11-04.
- mvp: ytan 99 999 999 kvm gav "Fotografering 500001 h 30 min", och 1e300 gav tal i e-form och 341 px sidledsscroll i 390 px. Nu högst 100 000 kvm (`max` på fältet): steg 2 stoppar med "Kontrollera ytan, högst 100 000 kvm." och tidsrutan säger "Kontrollera ytan för att se total tid." Gränsen är agentens val, inte Bildfabs.
- mvp: när restiden föll (offline, tjänsten nere) sa tidsrutan ändå "Restid räknas när adressen är ifylld." fast adressen var ifylld. Nu "Restid kunde inte räknas. Förfrågan går att skicka ändå." (att skicka offline provat).
- google och cal: ett långt ord utan mellanslag (adress, namn, e-post) gav 1 200 till 1 900 px sidledsscroll på bekräftelsesidan och i cal Obekräftade, för gridkolumnerna växte efter ordet. Nu `overflow-wrap: anywhere` på `body` (var `break-word`, som inte krymper kolumnen).
- Utan fynd: blockerad lagring (alla sidor fungerar, data finns bara under besöket), restid som hänger (alla fyra sidor visar "Försök igen om en stund." efter 10 s).
- Kvar, inte ändrat: efter ett restidsfel finns ingen knapp för nytt försök; man får ändra adressen.

## Rättat 2026-12-09, nattpass 10, tangentbord (grenen `natt10/2026-12-09`)
Headless Playwright lokalt mot `http.server`, bara tangentbord, Chrome, WebKit och Firefox, 390 och 1440 px. Skripten i `%TEMP%\aifabriken-lanes\natt10-bildfab\`: `gmodal.js` före 34 fynd, efter 0; `tapp.js` före 18 fynd i Chrome, efter 0 utom två avsedda (se nedan); `mvpkbd.js` före 5 fynd i Chrome, efter 0. `kbd.js` (Tab genom 14 vyer): alla fokuserade element har synlig fokusring och alla klickbara element nås med Tab, före och efter. natt8:s `sweep.js`, `schema.js`, `ledigt.js` och `ifyllt.js` gröna efter. Testerna 20 av 20.
- google bokningsrutan: ingen dialogroll, Escape stängde inte, Tab och Shift+Tab gick ut till sidan bakom, och efter Avbryt hamnade fokus överst på sidan. Nu inbyggd `<dialog>` med `showModal()`: Escape stänger, bakgrunden är inert och fokus går tillbaka till tidsknappen.
- google, cal och mobil: varje knapp som ritar om vyn (veckopilar, välj dag, månadspil, mejlflik, Mäklare/Arkitekt, dag och tid i mobil, schemareglagen) tappade fokus till sidans början, så tangentbordet fick tabba om hela sidan. Samma vid omritningar som kommer av sig själva (restiden för demodatan i mobil). Nu får ersättaren (samma `data-`-attribut) fokus efter klick, ändring och varje `render()`. Fotografens Nej i mobil flyttar fokus till första skälet.
- mvp: Nästa och Föregående lämnade fokus vid knapparna under det nya steget (på sista steget göms Nästa, så fokus hamnade överst på sidan), och val av datum tappade fokus. Nu får stegets första rubrik fokus och datumet behåller det.
- Kvar, avsett: när knappen och dess kort försvinner (mobil "Lägg till" på hemskärmsrutan, ett skäl för fotografens Nej) finns ingen ersättare, och fokus går till sidans början.

## Rättat 2026-12-09, nattpass 8 (grenen `natt8/2026-12-09`)
Headless Playwright lokalt mot `http.server`, låtsad klocka 9 till 15 december 2026, Chrome och WebKit. Skripten `schema.js`, `ledigt.js` och `sweep.js` i `%TEMP%\aifabriken-lanes\natt8-bildfab\`: `schema.js` före 4 fynd, efter 0; `ledigt.js` före 3, efter 0 (3 körningar av 3); `ifyllt.js` före 2, efter 0. `sweep.js` (alla sju vyer i 360 och 390 px, Chrome och WebKit): inga JS-fel, ingen sidledsscroll, inga element utanför kanten, före och efter. Testerna 20 av 20.
- mobil fotograf Mina tider: att stänga en dag eller korta tiderna med en bekräftad eller väntande bokning där gav ingen varning; bokningen låg kvar tyst utanför schemat. Nu en ruta överst med varje bokning (datum, tid, namn, status), som cal:s Tillgänglighet.
- mobil fotograf Lediga dagar: perioder som passerat listades för alltid, och krockvarningen räknade jobb som redan varit ("2 bokningar" mitt i en pågående period där ett jobb passerat). Nu visas bara pågående och kommande perioder, och bara kommande bokningar räknas.
- mobil fotograf Lediga dagar: ett halvifyllt datum tömdes när fliken ritades om, vilket sker när den andra telefonen sparar och när restiden för demodatan fylls i första sekunderna. Lägg till gjorde då ingenting (fältet krävs). Hittat för att `ledigt.js` föll på live men inte lokalt, beroende på tajming. Nu följer värdena med vid omritning; formuläret töms efter Lägg till.

## Rättat 2026-12-08, nattpass 6 (grenen `natt6/2026-12-08`)
Headless Playwright (Chrome) lokalt mot `http.server`, 390 px, låtsad klocka 22 och 28 december 2026. Skriptet `mobil.js` i `%TEMP%\aifabriken-lanes\natt6-bildfab\`: före 3 fynd, efter 0. `smoke.js` (alla sju vyer, 390 och 1440 px): inga JS-fel, ingen sidledsscroll. Testerna 20 av 20.
- mobil mäklare: rubriken för steg 4 tappade numret när en dag valts ("Tid · onsdag 23 december" mellan "3 · Dag" och "5 · Du"). Nu "4 · Tid · onsdag 23 december".
- mobil mäklare: dagknapparna lästes upp som "ons 23" utan månad, och stängda dagar utan skäl. Nu `aria-label` med hela datumet, helgdagens namn och "inga lediga tider", som mvp:s datumknappar.
- mobil Mina bokningar: en förfrågan vars dag passerat utan svar visade "Väntar på svar", fast inget längre går att svara på (sedan `cee0a17`). Nu "Obesvarad".

## Rättat 2026-12-08, nattpass (grenen `natt3/2026-12-08`)
Headless Playwright (Chrome) lokalt mot `http.server` med låtsad klocka, skripten `past.js`, `past390.js` och `past2.js` i `%TEMP%\aifabriken-lanes\natt3-bildfab\`. Före: båda faller, efter: båda gröna. Restidstesterna 17 av 17.
- mvp Fotografvy: en förfrågan vars önskade datum alla passerat visade Bekräfta och lät fotografen boka ett datum bakåt i tiden (återbesök tre veckor efter demodatan: 3 passerade datum i listan). Nu visas "Alla önskade datum har passerat." och bara Avböj; vid delvis passerade går bara de kvarvarande att välja, med sin ursprungliga ordning (2., 3.). Samma regel som cal och mobil fick 2026-11-25.
- mvp demodatan: BF-1041 fick samma måndag två gånger när demon startade en tisdag (5 dagar fram blev söndag och flyttades till måndag, 6 dagar fram var samma måndag). Nu räknas vardagar, som i de andra demona: tre olika datum.

## Rättat 2026-12-08, helgdagar (grenen `natt3/2026-12-08`)
Headless Playwright (Chrome) lokalt med låtsad klocka 22 december 2026 kl. 09, 390 px. Skriptet `helg.js` i `%TEMP%\aifabriken-lanes\natt3-bokningssystem\`: före 7 fynd, efter 0 (före: sex bokningsbara helgdagar och en etikett utan helgdagens namn). Testerna 20 av 20 (3 nya i `test/helgdag.test.js`).
- mvp och mobil: röda dagar gick att välja, i mvp juldagen, nyårsdagen och trettondedag jul, i mobil nyårsafton, nyårsdagen och trettondedag jul. Julafton och nyårsafton var stängda i mvp bara för att låtsasfunktionen råkade markera dem fulla. Nu stänger `helgdag.js` röda dagar plus midsommar-, jul- och nyårsafton i båda; mvp:s datumknapp läser upp helgdagens namn ("tors 24 dec., julafton, ej bokningsbar").
- Google- och Cal-demon är orörda: de återskapar verktygen som de är.

## Rättat 2026-11-25, inställningspass (grenen `prefs/2026-11-25`)
Headless Playwright (Chromium) lokalt, 14 vyer: mörkt läge, reducerad rörelse, 200 % textzoom i 1280 och 390 px, Windows kontrastläge (`forcedColors`). Sajten har inget mörkt läge och deklarerar inget `color-scheme`, så mörkt läge ger samma ljusa sidor; inget lades till. Skriptet `prefs.js` i `%TEMP%\aifabriken-lanes\prefs-bildfab\`: 24 fynd före, 4 efter (de kvarvarande nedan och i P3). Restidstesterna 17 av 17.
- Reducerad rörelse: telefonnotisen i cal och mobil animerades, reglagen gled och mvp Nästa rullade mjukt. Nu av med `prefers-reduced-motion: reduce`; samma villkor på mobilens tryck på notisen.
- 200 % zoom i 390 px: sidledsscroll på startsidan (66 px), cal bokningssida (111), cal Obekräftade (13), cal Tillgänglighet (139), mvp Boka och Fotografvy (88) och tidsfält och Workspace-märken utanför kanten i google Bokningsschema. Nu 0 utom mobil/ (P3). Rättat med `minmax(0, 1fr)`, radbrytning i flex-rader och ord som får brytas.
- Kontrastläge: valt läge (demoraden, menyn, mobilens paket, tider och segment, mvp:s piller och datum, cal:s valda dag), lediga dagar i cal, Ja/Nej-knapparna och reglagen syntes inte, för bakgrunder tvingas bort. Nu systemfärger (`Highlight`, `ButtonText`) och kanter. Reglagen har fokusring från tangentbordet.
- Text: mvp tackrutan sa "Ny bokning" fast flödet är en förfrågan (nu "Ny förfrågan"); `.ics`-beskrivningen skrev "1200 kvm" (nu "1 200 kvm"); cal bokningssidan visade "Mån 30 Nov." (nu "Mån 30 nov."); startsidan "om fasta bufferten" (nu "om den fasta bufferten"). Ingen em-dash, decimalpunkt eller engelsk text kvar i det som visas.
- Kvar utan åtgärd: händelserutan i google Veckovy klipper adressraden vid 200 % zoom, för höjden följer bokningens längd som i Google Kalender; rutan är en knapp som öppnar hela bokningen.

## Rättat 2026-11-25, webbläsarpass (grenen `xb/2026-11-25`)
Samma flöden i WebKit (Playwright 1.64.1, webkit-2370, iPhone 13-profil), Firefox (firefox-1555, 1440 px) och Chromium (390 px), lokalt: alla sidor, bokning i google och cal, tidsfält, datumblockering, mvp hela förfrågan med "120,5" i kvm, `.ics`, mobil bokning och Ja, Lediga dagar, två-telefonsidan. Inga JS-fel, ingen sidledsscroll, samma datumtexter (`sv-SE`) och samma sparade data i alla tre. Ingen iPhone provad, bara WebKit på Windows.
- google, cal, mvp, mobil Mina tider: alla textfält, listor och tidsfält var 14 px. Safari på iPhone zoomar in sidan när ett fält under 16 px får fokus. Nu 16 px på pekskärm (`pointer: coarse`), oförändrat med mus. WebKit-skriptet: 9 vyer med fält under 16 px före, 0 efter. Själva zoomen går inte att visa i WebKit på Windows.
- mobil/app.html: Skicka-raden ligger fast 64 px från botten, men flikraden växer med `safe-area-inset-bottom` (34 px på iPhone med hemstreck när appen öppnas direkt). Med 34 px insatt täckte raden flikarna med 31 px, nu 0. WebKit på Windows ger 0 px, så värdet byttes in i skriptet.

## Rättat 2026-11-25, scenariojakt (grenen `scen/2026-11-25`)
Headless Playwright-scenarier lokalt (skripten utanför repot): två flikar, en vecka med låtsad klocka, uppgradering från fyra äldre byggen med sparad data, 400 bokningar per demo, byte mellan 1440 och 390 px mitt i flöden. Restidstesterna 17 av 17; det nya faller på gammal kod.
- google, cal: två öppna flikar skrev över varandra. Flik B:s bokning raderade flik A:s, och en bokning i kundfliken gjorde ett godkännande i fotografvyn ogjort. Nu läser sidan om demodatan när en annan flik sparar och ritar om, utom mitt i ett textfält. Före 3 fel, efter 0.
- mobil: byte till Mina bokningar medan restiden räknades gav `TypeError` i `makDelar` (2 av 4 körningar). Rättat i `restid.js`: svar som kommer när adressfältet lämnat sidan ignoreras, gäller alla sidor. `restid.js?v=2026-11-25`.
- cal och mobil: återbesök efter en vecka visade Godkänn, Ja/Nej, Avboka, "Tiden är reserverad" och räknarbadgen för förfrågningar vars dag passerat. Nu bara för dagens datum och framåt, som Kommande och Jobb redan gjorde.
- Utan fynd: uppgradering från `d0b28a8`, `89d518a`, `e6e75dd`, `b51b589` (16 vyer, inga JS-fel); 400 bokningar per demo (1,2 MB localStorage, alla vyer under 300 ms, åtgärder under 100 ms); breddbyte mitt i formulär (värden kvar, ingen sidledsscroll). Inloggning, import och tjänstearbetare finns inte i demon.

## Rättat 2026-11-25, fart, tillgänglighet och metadata (grenen `speed/2026-11-25`, `851e34d`)
Playwright live i 390 px (4x CPU, Slow 4G) och 1440 px, före och efter deploy.
- mvp: bilderna var 2,9 MB jpg (upp till 3000 px breda för 231 till 356 px stora kort). Nu WebP, 157 KB för korten och den smala heron, width/height, lazy på kort 2 och 3, hero med preload. 390 px: LCP 13 576 ms till 2 780 ms, 3 018 KB till 265 KB.
- Typsnitten från Google Fonts blockerade renderingen (1 begäran per sida). Nu egna filer med preload, 0 blockerande. Startsidan i 390 px: CLS 0,14 till 0.
- mobil/app.html: rubrikraden och flikraden fylls av skriptet efter första målningen och flyttade innehållet. Nu reserverad höjd, CLS i 390 px 0,069 till 0,004 (lokalt, mätt efter typsnittsbytet).
- axe: heading-order (startsidan, mvp, app.html) och region (mvp hero och skissrad, app.html sidhuvud) 0 fynd. Kortrubriker och stegrubriker är h2 med samma utseende.
- Alla sidor: meta description, og:title, og:description, og:image och favicon (loggan). Ingen canonical (noindex), inget manifest (ingen PWA).

## Rättat 2026-11-24, buggjakt 2 (grenen `hunt2/2026-11-24`)
Playwright-skript lokalt: alla 24 vyer i 390 och 1440 px (inga JS-fel, trasiga bilder eller punkt som decimaltecken), plus 10 flödeskontroller, alla gröna efter (4 av dem kördes före rättningen och föll). Restidstesterna 16 av 16; de 2 nya faller på gammal kod.
- restid, alla sidor: nätfel visade "Restid: Failed to fetch" på engelska och ett svar som aldrig kom lät "Räknar restid ..." stå kvar. Nu svenskt fel och 10 s tidsgräns; ortstipset visas bara när adressen inte hittas, annars "Försök igen om en stund."
- cal Tillgänglighet och mobil Mina tider: "Tordag" i stället för Torsdag.
- cal Tillgänglighet i 390 px: 81 px sidledsscroll (schemaraden). Nu 0.
- cal, google, mobil: starttid 23:30 gav sluttiden "24:30". Nu högst 23:59.
- google Bokningsschema: tom titel gav en bokningssida utan rubrik. Tom titel ignoreras.
- mobil: fotografens Ja eller Nej i en inaktuell vy kunde göra en avbokad bokning bekräftad, och mäklarens Avboka kunde skriva över en avböjd. Nu bara från rätt status.
- mobil: bokning utan firma visade "Namn, · 070 ..." och tel-länken hade mellanslag. Rättat.
- mvp: ett utkast på steg 4 vars datum passerat gick att skicka utan datum. Nu kontrolleras alla steg vid Skicka.
- Efter deploy var HTML ny men `restid.js` gammal (Cloudflare-träff, max-age 14400). Sidorna laddar nu `restid.js?v=...`.
- Länkar: alla interna sidor, bilder, typsnitt, Google Kalender, Google Maps, Nominatim och OSRM svarar 200. Okänd sökväg under `buildapp.se/bildfab/` ger 404 från GitHub Pages för buildapp.se, inte från det här repot.

## Rättat 2026-11-24, buggjakt i mvp (grenen `hunt/2026-11-24`)
Playwright-skript i 390 och 1440 px: 10 fel före, 18 av 18 kontroller gröna efter.
- Enter i ett textfält (t.ex. Adress) skickade formuläret och visade "Fyll i företag och namn." på steg 2. Nu betyder Enter Nästa före sista steget.
- Omladdning mitt i flödet tömde allt. Nu sparas steg, fält, valda datum och restid som utkast i localStorage; utkastet töms när förfrågan skickas. Passerade datum släpps vid återställning.
- Negativ yta (-50) visades som "−50 kvm". Nu räknas den som 0 och visas inte.
- `#klar` utan skickad förfrågan (omladdning av tackrutan, direktlänk) visade tom referens och "En kopia skickas till ." Nu visas formuläret.
- Månadspilarna i kalendern var 36 px, nu 44 px.

## Rättat 2026-11-24, UX-granskning (grenen `deep/2026-11-24`)
ux-audit-skriptet på alla sex sidor i 390 px: 6 av 8 på live före, 7 av 8 lokalt efter (kvarvarande Fitts-varning gäller osynliga radio- och kryssrutor inuti 44 px-etiketter, falsklarm).
- google, cal, mobil, mvp: demorad, veckopilar, tidsknappar, segmentknappar, menylänkar och val-piller minst 44 px (var 32 till 39 px).
- mobil `app.html`: påbörjad bokning (kund, paket, adress, dag, tid) överlever omladdning; "Återställ demo" rensar utkastet.
- mvp Fotografvy: 178 px sidledsscroll i 390 px (summeringen med tre `nowrap`-tal bredvid varandra). Nu staplad som sammanfattningsrutan, 0 px.

## Rättat 2026-11-24 (grenen `deep/2026-11-24`)
Verifierat med jsdom-skript (före: 8 fel, efter: 0) och en låtsad klocka fredag 12:00 (före: tom startvecka, efter: vecka 1 med 12 tider).
- cal: kunden får "Förfrågan skickad" direkt vid förfrågan, avbokningar mejlas till båda parter. Mejlnotisen på låsskärmen har inga Godkänn/Avböj-knappar längre, bara "Öppna mejlet" till inkorgen.
- cal och google: Tillgänglighet/Bokningsschema listar framtida bokningar som hamnat utanför schemat eller på en blockerad dag. Bokningarna ligger kvar, som i verktygen.
- google: bokningssidan öppnar på första veckan med en ledig tid (max 8 veckor fram).
- google: inkorgens Ja/Kanske sparar svaret och visar det; bokningen gäller oavsett.

## Rättat 2026-11-04 (grenen `claude/backlog-2026-11-04`)
- mvp .ics: VTIMEZONE för Europe/Stockholm, radvikning vid 75 oktetter, restid och tidsfönster i beskrivningen (även i Google-länken), "Flexibelt" blir en heldagshändelse i stället för 09:00.
- cal: räknarbadgen sträcktes på höjden i mobil-admin. Menyn radbröt etiketterna och gridraden fylldes ut till 110 till 185 px; nu en rad, 44 px höga flikar, badgen 18 px.
