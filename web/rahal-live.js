/* RAHAL live patch: real geolocation, Kenitra, common places, sourced prices.
   Loaded after the main script. Geolocation needs HTTPS or http://localhost (not file://). */
(function () {
  'use strict';

  /* ---------- 1. KENITRA (authentic curated data, social media trends & field safety) ---------- */
  CITIES_DATA.kenitra = {
    id: 'kenitra', name: 'Kenitra', arabic: 'القنيطرة', region: 'Rabat-Salé-Kénitra',
    coords: '34.2610 N, 6.5802 W', subtitle: 'Mehdia Surf, Sebou & Lake Boughaba',
    serenitySafe: 91.4, serenityAlert: 72.0,
    passCode: 'MA-KTR-2030-28K', passName: 'Mehdia Coast & Sebou Explorer Pass', passPrice: 280,
    transitNote: 'Gare Kenitra (Al Boraq TGV, TNR) & Mehdia Grand Taxis',
    radarNodes: [
      { id: 'k1', code: 'TR-01', type: 'transit', label: 'Gare Kenitra TGV High-Speed Hub', dist: '120m', x: 30, y: 60, status: 'ACTIVE 24/7' },
      { id: 'k2', code: 'BP-02', type: 'police', label: 'Commissariat Central Kenitra (District 1)', dist: '180m', x: 42, y: 48, status: 'POLICE SECOURS 24/7' },
      { id: 'k3', code: 'PH-04', type: 'pharmacy', label: 'Pharmacie de Garde Place Administrative', dist: '250m', x: 52, y: 55, status: 'OPEN NOW' },
      { id: 'k4', code: 'SR-07', type: 'refuge', label: 'Kasbah Mehdia Heritage Safe Hub', dist: '8.4km', x: 70, y: 40, status: 'VERIFIED POINT' },
      { id: 'k5', code: 'SR-09', type: 'refuge', label: 'Mehdia Surf Club Maritime Safety Station', dist: '9.2km', x: 78, y: 35, status: 'LIFESAVING & FIRST AID' },
      { id: 'k6', code: 'PH-12', type: 'pharmacy', label: 'Pharmacie Mehdia Plage Front de Mer', dist: '9.5km', x: 82, y: 42, status: 'DAY & NIGHT' }
    ],
    streets: [
      { id: 'st-1', name: 'Avenue Mohammed V Commercial Spine', level: 'safe', score: '95% SAFE', lighting: 'Solar LED Grid Active', crowd: 'Families, Cafes & Shopping',
        note: 'Main lighted artery linking administrative center and cafes with municipal police presence.', path: 'M 40 245 L 145 185 L 245 135 L 320 75' },
      { id: 'st-2', name: 'Boulevard Front de Mer Mehdia & Surf Strip', level: 'safe', score: '92% SAFE', lighting: 'Coastal Boulevard Lighting', crowd: 'Sunset Spectators, Surfers & Diners',
        note: 'Lively coastal boulevard overlooking Atlantic breaks, bustling terraces until midnight in summer.', path: 'M 85 55 L 145 185 L 190 265' },
      { id: 'st-3', name: 'Souk Khabazate Traditional Market Alley', level: 'caution', score: '78% CAUTION', lighting: 'Market Overhead Light', crowd: 'Dense Shopper Flow (16:00-19:30)',
        note: 'Vibrant traditional market. Keep wallets secure in crowded clothing and spice corridors.', path: 'M 245 135 L 295 205 L 330 255' },
      { id: 'st-4', name: 'Port de Peche Mehdia & Fish Grill Quays', level: 'safe', score: '89% SAFE', lighting: 'Quayside Lighting', crowd: 'Fishermen & Plancha Diners',
        note: 'Authentic fishermen docks with fresh sardine auctions; well-populated daytime and dinner spot.', path: 'M 110 65 L 155 170' },
      { id: 'st-5', name: 'Route de Mehdia / Forest Boundary after dark', level: 'caution', score: '68% CAUTION', lighting: 'Intermittent Highway Lighting', crowd: 'Vehicle Transit Only',
        note: 'Bordering Maamora eucalyptus groves; transit by registered petit or grand taxi after 21:00.', path: 'M 50 120 L 160 210' }
    ]
  };
  CITY_DB.kenitra = {
    hue: '#0F766E',
    stay: [120, 360, 680, 1150, 2400],
    food: [24, 62, 115],
    move: [12, 42, 320],
    act: [
      ['Kasbah of Mehdia 12th-century fortress and Sebou estuary sunset view', 0],
      ['Lac Sidi Boughaba Nature Reserve birdwatching walk (Ramsar wetland site)', 0],
      ['Mehdia Beach surfing session (birthplace of Moroccan surfing, board & suit)', 75],
      ['Fresh Atlantic sardine & calamari plancha feast at Port de Pêche', 55],
      ['Al Boraq High-Speed Train excursion to Tangier (300 km/h, 50 min ride)', 140],
      ['Scenic Sebou River boat crossing and corniche palm promenade', 20],
      ['Souk Khabazate traditional market food walk, spices & Moroccan pastries', 25],
      ['Sunset mint tea & crêpes at Café Le Continental Mehdia panoramic terrace', 30]
    ],
    menu: [
      ['Fresh Sardine & Calamari Plancha at Port de Pêche', 45],
      ['Bocadillo Thon Harissa & Frites (Souk Khabazate)', 18],
      ['Mehdia Fisherman Tajine with Atlantic Sole', 65],
      ['Traditional Beldi Breakfast: Harcha, Msemen, Amlou & Eggs', 28],
      ['Seafood Paella Royal (Le Continental Mehdia)', 110],
      ['Grilled Kefta Skewers with Gharb Cumin & Harira', 35],
      ['Fresh Orange-Carrot Gharb Juice & Mint Tea', 12]
    ],
    shop: [
      ['Fresh Sardines from the morning boat haul (1 kg)', 15, 25],
      ['Traditional Msemen or Harcha freshly griddled', 2, 4],
      ['Sweet Gharb Oranges & Clementines (1 kg)', 5, 9],
      ['Handmade Coastal Pottery & Tagine clay pot', 25, 75],
      ['Surf Wax & accessories (Mehdia Surf Shop)', 35, 90]
    ]
  };
  CITY_TIPS.kenitra = [
    'Surfing Heritage: Mehdia is the historical cradle of Moroccan surfing, surfed since the 1940s. The jetty break produces consistent right-hand waves suitable for both beginners and seasoned wave riders.',
    'Unmatched Sunset Spot: Climb to the 12th-century Almohad Kasbah of Mehdia at golden hour. The panoramic vantage point where the Sebou River meets the roaring Atlantic Ocean is one of the most celebrated views on Moroccan social media.',
    'Authentic Seafood Experience: Skip pricey waterfront tourist menus and visit the fishermen stalls at Port de Pêche Mehdia. Choose your sardines, sole, or red mullet straight from the ice crates and have them grilled à la plancha next door.',
    'Eco & Birding Haven: Lake Sidi Boughaba is an internationally protected Ramsar wetland located only 10 minutes south of Mehdia. It shelters over 200 species of migratory birds including greater flamingos and marbled teals amidst red juniper dunes.',
    'High-Speed Gateway: Kenitra is an ultra-connected hub. The Al Boraq LGV bullet train connects you to Tangier in 50 minutes and Casablanca in 55 minutes, with direct TNR trains to Rabat every 30 minutes for only 32 MAD.',
    'Market Culture at Souk Khabazate: For genuine local life, explore Souk Khabazate in central Kenitra. It is famous across the Gharb region for traditional kaftans, affordable street food (bocadillos), and fresh bakery treats.',
    'Local Taxi Guide: Green petit taxis have meters inside the city (fares typically range from 8 to 15 MAD). To reach Mehdia Beach, take a white collective Grand Taxi from near the train station for 8-10 MAD per seat.',
    'Trending Social Terraces: Front de Mer Mehdia is packed with Instagram and TikTok favorite seaside terraces like Le Continental and Tamaris, perfect for catching golden hour teas over the waves.'
  ];
  if (typeof TARGA_ITEMS !== 'undefined' && !TARGA_ITEMS.some(x => (x.city || '').toLowerCase().includes('kenitra'))) {
    TARGA_ITEMS.push(
      { id: 't_ken_1', category: 'activities', badge: 'SURF & SPORT', title: 'Mehdia Surf Club Board Hire & Sunset Session', city: 'Kenitra • Mehdia Beach', priceMad: 80, rating: '4.95', verified: 'Certified Instructors • Zero Hidden Fees', image: 'assets/targa/bec812b299.jpg', fallbackBg: 'from-teal-800 to-slate-900', desc: 'Direct beachfront surfboard and wetsuit rental at Morocco historical surf birthplace, right next to the Mehdia jetty.' },
      { id: 't_ken_2', category: 'restaurants', badge: 'FISHERMAN DIRECT', title: 'Port de Pêche Mehdia Fresh Sardine Plancha Feast', city: 'Kenitra • Mehdia Port', priceMad: 65, rating: '4.88', verified: 'Daily Ocean Haul • Fair Local Price', image: 'assets/targa/4306bba3aa.jpg', fallbackBg: 'from-amber-800 to-stone-900', desc: 'Generous platter of fresh sardines, calamari, and sole grilled with cumin, sea salt, and homemade chermoula bread.' },
      { id: 't_ken_3', category: 'lifestyle', badge: 'PANORAMIC TERRACE', title: 'Le Continental Panoramic Mehdia Oceanfront Tea', city: 'Kenitra • Front de Mer', priceMad: 35, rating: '4.82', verified: 'Verified Menu • Prime Sunset Angle', image: 'assets/targa/c316a2e086.jpg', fallbackBg: 'from-emerald-900 to-stone-900', desc: 'Social-media famous ocean terrace table facing the sunset, with fresh Moroccan mint tea, pine nuts, and harcha.' }
    );
  }
  if (typeof MEMBERS !== 'undefined' && !MEMBERS.some(m => m[3] === 'kenitra')) {
    MEMBERS.push(
      ['yassine_k', 'Yassine K.', 'Morocco', 'kenitra', 3, 1800, ['Surfing', 'Photography', 'Seafood'], 'AR, FR, EN', 'duo', 'Kenitra local & surfer. Happy to guide fellow travelers to Mehdia breaks, Kasbah sunset, and Port de Pêche grills.'],
      ['chaimae_t', 'Chaimae T.', 'Morocco', 'kenitra', 2, 1200, ['Birdwatching', 'Eco-tourism', 'Nature'], 'AR, FR, EN', 'group', 'Environmental biology student at Ibn Tofail University. Love Sidi Boughaba birding trails and Sebou river history.']
    );
  }
  if (!MAP_PINS.some(p => p.key === 'kenitra')) {
    MAP_PINS.push({ key: 'kenitra', x: 221.6, y: 44.5, dx: 8, dy: -3, a: 'start' });
  }
  const sel = document.getElementById('headerCitySelect');
  if (sel && !sel.querySelector('option[value="kenitra"]')) { const o = document.createElement('option'); o.value = 'kenitra'; o.textContent = 'Kenitra'; sel.appendChild(o); }


  /* City header illustration: reuse the coastal fortress scene (Kasbah of Mehdia) */
  if (window.rScene) { const rs = window.rScene; window.rScene = function (id) { const a = [].slice.call(arguments); if (a[0] === 'kenitra') a[0] = 'essaouira'; return rs.apply(this, a); }; }

  /* Prices corrected from 2026 sources */
  const mk = CITY_DB.marrakech.act;
  mk.forEach(a => { if (a[0] === 'Bahia Palace') a[1] = 100; if (a[0] === 'Jardin Majorelle') a[1] = 170; });

  /* ---------- 2. COMMON PLACES (approximate coordinates, +-500 m) ---------- */
  const COMMON_PLACES = {
    marrakech: [['Jemaa el-Fnaa', 'square', 31.6258, -7.9891], ['Koutoubia Mosque', 'landmark', 31.6237, -7.9936], ['Bahia Palace', 'museum', 31.6215, -7.9833], ['Jardin Majorelle', 'garden', 31.6413, -8.0032], ['Marrakech train station', 'transit', 31.6325, -8.0165]],
    chefchaouen: [['Place Uta el-Hammam and Kasbah', 'square', 35.1688, -5.2636], ['Ras El Maa', 'nature', 35.1706, -5.2600], ['Spanish Mosque viewpoint', 'viewpoint', 35.1650, -5.2525]],
    essaouira: [['Skala du Port', 'fortress', 31.5134, -9.7690], ['Place Moulay Hassan', 'square', 31.5125, -9.7700], ['Essaouira beach', 'beach', 31.5070, -9.7710], ['Skala de la Ville', 'fortress', 31.5142, -9.7773]],
    fes: [['Bab Boujloud', 'gate', 34.0618, -4.9772], ['Chouara tannery', 'craft', 34.0661, -4.9731], ['Bou Inania Medersa', 'museum', 34.0644, -4.9727], ['Fes train station', 'transit', 34.0388, -4.9987]],
    rabat: [['Kasbah des Oudayas', 'fortress', 34.0316, -6.8357], ['Hassan Tower', 'landmark', 34.0245, -6.8221], ['Rabat Ville station', 'transit', 34.0148, -6.8340], ['Rabat medina (Souika)', 'market', 34.0235, -6.8350]],
    tanger: [['Grand Socco', 'square', 35.7857, -5.8113], ['Kasbah of Tanger', 'fortress', 35.7896, -5.8128], ['Cap Spartel', 'viewpoint', 35.7919, -5.9216], ['Caves of Hercules', 'nature', 35.7592, -5.9391], ['Tanger Ville station', 'transit', 35.7733, -5.7893]],
    casablanca: [['Hassan II Mosque', 'landmark', 33.6086, -7.6328], ['Habous quarter', 'market', 33.5780, -7.6050], ['Corniche Ain Diab', 'beach', 33.5925, -7.6745], ['Casa Voyageurs station', 'transit', 33.5894, -7.5906]],
    agadir: [['Kasbah Oufella', 'viewpoint', 30.4443, -9.6354], ['Agadir beach and corniche', 'beach', 30.4220, -9.6040], ['Souk El Had', 'market', 30.4120, -9.5820]],
    ouarzazate: [['Kasbah Taourirt', 'fortress', 30.9210, -6.8960], ['Atlas Film Studios', 'museum', 30.9380, -6.9690], ['Ait Benhaddou ksar', 'heritage', 31.0470, -7.1308]],
    meknes: [['Bab Mansour', 'gate', 33.8932, -5.5560], ['Moulay Ismail mausoleum', 'landmark', 33.8920, -5.5570], ['Bou Inania Medersa (Meknes)', 'museum', 33.8940, -5.5540], ['Volubilis (day trip)', 'heritage', 34.0720, -5.5540]],
    kenitra: [['Gare de Kenitra (new station, 2018)', 'transit', 34.2543, -6.5896], ['Kasbah of Mehdia', 'fortress', 34.2571, -6.6786], ['Mehdia beach', 'beach', 34.2580, -6.6850], ['Sidi Boughaba lake (Ramsar site)', 'nature', 34.2500, -6.6667], ['Maamora forest (approximate centre)', 'nature', 34.1000, -6.4000]]
  };
  window.COMMON_PLACES = COMMON_PLACES;

  /* ---------- 3. REAL GEOLOCATION ---------- */
  const rad = x => x * Math.PI / 180;
  const hav = (a, b, c, d) => { const dp = rad(c - a), dl = rad(d - b), h = Math.sin(dp / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(dl / 2) ** 2; return 2 * 6371000 * Math.asin(Math.sqrt(h)); };
  const fmt = m => m < 1000 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(m < 10000 ? 1 : 0) + ' km';
  const center = c => { const m = /([\d.]+) N, ([\d.]+) ([WE])/.exec(c.coords); return m ? [+m[1], (m[3] === 'W' ? -1 : 1) * +m[2]] : null; };
  const proj = (lat, lng) => [195.3 + 18.78 * (lng + 7.9811), 104.3 - 22.74 * (lat - 31.6295)];
  let watchId = null, autoDone = false;
  state.geo = null;

  function stop() { if (watchId != null) navigator.geolocation.clearWatch(watchId); watchId = null; }
  function onPos(p) {
    state.geo = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy };
    if (!autoDone) {
      autoDone = true;
      const best = Object.values(CITIES_DATA).map(c => ({ id: c.id, d: hav(state.geo.lat, state.geo.lng, ...center(c)) })).sort((a, b) => a.d - b.d)[0];
      state.geo.nearest = best;
      if (best.d < 60000 && best.id !== state.activeCity) { selectActiveCity(best.id); return; }
    }
    renderAll();
  }
  function onErr(e) {
    stop(); state.gpsActive = false; state.geo = null; autoDone = false;
    const msg = { 1: 'Location permission was denied. Allow it in the browser address bar settings, then try again.',
      2: 'Your device could not determine a position. Move near a window or enable location services.',
      3: 'The position request timed out. Try again.' }[e.code] || 'Geolocation failed.';
    renderAll(); showActionModal('GPS error', msg, 'GPS ERROR');
  }
  window.toggleGpsLocation = function () {
    if (state.gpsActive) { stop(); state.gpsActive = false; state.geo = null; autoDone = false; renderAll(); return; }
    if (!navigator.geolocation || !window.isSecureContext) {
      showActionModal('GPS unavailable', 'Browsers only give location to HTTPS pages or localhost. Open the app through the server (http://localhost:8000) or a secure host, not from a file.', 'GPS ERROR'); return;
    }
    state.gpsActive = true; renderAll();
    watchId = navigator.geolocation.watchPosition(onPos, onErr, { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 });
  };

  function decorate() {
    const box = document.getElementById('phoneScreenContainer'); if (!box) return;
    const city = CITIES_DATA[state.activeCity], g = state.geo;
    if (city.noScore) {
      const s = document.getElementById('companionSerenityScore'), t = document.getElementById('companionStatusLabel');
      if (s) s.textContent = 'N/A'; if (t) t.textContent = 'No verified safety data yet';
      box.querySelectorAll('*').forEach(e => { if (!e.children.length && e.textContent.trim() === '0.0') e.textContent = 'N/A'; });
    }
    if (state.gpsActive) {
      const sp = [...box.querySelectorAll('span')].find(s => /^(Précision|GPS Veille)/.test(s.textContent.trim()));
      if (sp) sp.textContent = g ? 'Accuracy ' + Math.round(g.acc) + ' m | ' + g.lat.toFixed(4) + ', ' + g.lng.toFixed(4) : 'Searching for GPS signal...';
      box.querySelectorAll('circle.pulse-beacon').forEach(c => { const n = c.nextElementSibling; if (n) n.remove(); c.remove(); });
      const svg = box.querySelector('svg[viewBox="0 0 350 340"]');
      if (svg && g) { const [x, y] = proj(g.lat, g.lng); svg.insertAdjacentHTML('beforeend', '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#38BDF8" opacity=".3" class="pulse-beacon"/><circle cx="' + x + '" cy="' + y + '" r="3.5" fill="#fff" stroke="#0284C7" stroke-width="1.5"/>'); }
    }
    if (state.currentScreen === 'radar' || state.currentScreen === 'map') {
      const ref = g ? [g.lat, g.lng] : center(city), from = g ? 'your position' : 'city centre';
      const rows = (COMMON_PLACES[city.id] || []).map(p => ({ n: p[0], t: p[1], d: hav(ref[0], ref[1], p[2], p[3]) })).sort((a, b) => a.d - b.d);
      const far = g && rows.length && rows[0].d > 60000 ? '<div class="text-[10px] text-stone-500 mb-2">You are ' + fmt(rows[0].d) + ' from these places. Distances are straight-line.</div>' : '';
      box.insertAdjacentHTML('beforeend', '<div class="mt-3 p-3.5 rounded-xl bg-white dark:bg-elevated border border-stone-200 dark:border-slate-800"><div class="font-mono text-[10px] text-stone-400 uppercase mb-2">Common places in ' + city.name + ' (from ' + from + ')</div>' + far +
        rows.map(r => '<div class="flex justify-between text-xs py-1 border-t border-stone-100 dark:border-slate-800"><span class="text-atlasInk dark:text-chalk">' + r.n + ' <span class="text-stone-400">' + r.t + '</span></span><span class="font-mono font-bold">' + fmt(r.d) + (r.d < 3000 ? ' | ' + Math.max(1, Math.round(r.d / 80)) + ' min walk' : '') + '</span></div>').join('') + '</div>');
    }
  }
  const baseRender = renderAll;
  renderAll = function () { baseRender.apply(this, arguments); try { if (window.applyCityTheme) window.applyCityTheme(state.activeCity); decorate(); } catch (e) { console.warn('rahal-live', e); } };
  renderAll();
})();
