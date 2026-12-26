// Restid med bil från Bildfabs kontor till en adress. Delas av alla demosidor.
// Demo: OpenStreetMap Nominatim (adress → koordinat) och OSRM:s demoserver (bilväg).
// Båda är gratis men inte till för skarp drift: max 1 anrop/s, ingen garanti. Skarpt: egen proxy med cache, se startsidan.
const KONTOR = { namn: "Brogatan 5, Umeå", lat: 63.8275765, lon: 20.2507526 };
const restidCache = {}; // löften, så att samma adress delar ett uppslag som redan är på väg

// Felsvar, nätfel ("Failed to fetch") och svar som dröjer över 10 s blir samma svenska fel.
const hamta = (url, fel) => fetch(url, { signal: AbortSignal.timeout(10000) })
  .then(r => { if (!r.ok) throw 0; return r.json(); })
  .catch(() => { throw new Error(fel); });

// Lyckas med { min, km, plats } eller kastar Error. min = enkel väg i minuter.
function restid(adress) {
  const nyckel = adress.trim().toLowerCase();
  return restidCache[nyckel] ??= slaUppRestid(adress).catch(e => { delete restidCache[nyckel]; throw e; });
}
async function slaUppRestid(adress) {
  // viewbox föredrar träffar i Västerbotten när ort saknas, men utesluter inte resten av Sverige
  const g = await hamta("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=se&viewbox=17,66,22,63&q=" + encodeURIComponent(adress), "Adresstjänsten svarar inte");
  if (!g.length) throw new Error("Hittar inte adressen");
  const { lat, lon, display_name } = g[0];
  const r = await hamta(`https://router.project-osrm.org/route/v1/driving/${KONTOR.lon},${KONTOR.lat};${lon},${lat}?overview=false`, "Vägtjänsten svarar inte");
  if (r.code !== "Ok" || !r.routes.length) throw new Error("Hittar ingen bilväg");
  return { min: Math.round(r.routes[0].duration / 60), km: r.routes[0].distance / 1000, plats: display_name };
}

const restidText = r => `${r.min} min enkel väg, ${(r.km).toFixed(1).replace(".", ",")} km (tur och retur ${r.min * 2} min)`;

// Kopplar ett adressfält till en rad som visar restiden. Väntar tills användaren slutat skriva (Nominatim tillåter 1 anrop/s).
// Svar som kommer efter att fältet tagits bort ur sidan (annan vy) ignoreras, och ett borttaget fält slår inte upp något.
// notis: text efter restiden, t.ex. för att märka att tjänsten inte klarar det själv.
function kopplaRestid(input, ut, klar, notis = "") {
  let timer, senaste = "";
  input.addEventListener("input", () => {
    clearTimeout(timer);
    // Ogiltigförklara svar som redan är på väg: de gäller en adress som inte längre står i fältet.
    // Den visade restiden gäller inte heller längre: släpp den nu, inte först när det nya svaret kommer.
    senaste = "";
    klar(null);
    const adress = input.value.trim();
    if (adress.length < 6) { ut.textContent = ""; return; }
    ut.textContent = "🚗 Räknar restid från kontoret ...";
    timer = setTimeout(async () => {
      if (!input.isConnected) return;
      senaste = adress;
      try {
        const r = await restid(adress);
        if (senaste !== adress || !input.isConnected) return;
        ut.textContent = `🚗 Från kontoret (${KONTOR.namn}): ${restidText(r)}${notis}`;
        klar(r);
      } catch (e) {
        if (senaste !== adress || !input.isConnected) return;
        // Ortstipset hjälper bara när adressen inte hittas, inte när en tjänst är nere.
        ut.textContent = `🚗 Restid: ${e.message}. ${e.message === "Hittar inte adressen" ? 'Lägg till ort, t.ex. "Storgatan 22, Umeå".' : "Försök igen om en stund."}`;
      }
    }, 900);
  });
}
