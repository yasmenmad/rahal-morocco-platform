/* Connects the standalone prototype to the RAHAL API when served by the backend.
   Without a server (file:// or offline) it does nothing and the app keeps working on embedded data. */
(async () => {
  const A = '/api', J = { 'Content-Type': 'application/json' };
  try { if (!(await fetch(A + '/health')).ok) return; } catch (e) { return; }
  const sid = localStorage.rahal_sid || (localStorage.rahal_sid = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()));
  const send = (m, u, b, h = {}) => fetch(A + u, { method: m, headers: { ...J, ...h }, body: b && JSON.stringify(b), keepalive: true }).catch(() => {});
  const $ = id => document.getElementById(id);
  window.RAHAL_API = true;

  // 1. usage analytics -> server (respects the "share anonymous usage" privacy toggle)
  const log = ST.log;
  ST.log = (t, v) => { log(t, v); if (!localStorage.getItem('rahal_notrack') && /^[a-z_]{1,24}$/.test(t)) send('POST', '/events', { sid, type: t, value: String(v ?? '').slice(0, 80) }); };

  // 2. street reports -> moderation queue
  const rep = window.submitCitizenReport;
  window.submitCitizenReport = function () {
    try {
      send('POST', '/reports', { city: state.activeCity, sid, level: document.querySelector('input[name=reportLevel]:checked').value,
        location: $('reportLocationInput').value, note: $('reportNoteInput').value });
    } catch (e) {}
    return rep.apply(this, arguments);
  };

  // 3. profile settings -> server
  const ps = window.profileSave2;
  if (ps) window.profileSave2 = function () {
    const r = ps.apply(this, arguments);
    try { const p = JSON.parse(localStorage.getItem('rahal_profile') || '{}'); delete p.avatar; send('PUT', '/profile/' + sid, p); } catch (e) {}
    return r;
  };

  // 3a. live serenity index (OpenStreetMap + weather + moderated community reports) replaces the simulated 'safe' score
  try {
    const live = await (await fetch(A + '/serenity')).json();
    live.filter(x => x.score != null).forEach(x => { const c = CITIES_DATA[x.city]; if (!c) return; c.serenitySafe = x.score; c.serenityAlert = Math.min(c.serenityAlert, Math.max(0, x.score - 5)); c.liveSources = x.sources_live; });
    if (live.some(x => x.score != null)) { window.RAHAL_LIVE = true; try { renderAll(); } catch (e) {} }
  } catch (e) {}

  // 3b. moderation set by admins is applied for every visitor
  const mod = async admin => {
    const r = await fetch(A + (admin ? '/admin/moderation' : '/moderation'), { headers: admin ? { Authorization: 'Bearer ' + tok } : {} });
    if (r.ok) { Object.assign(ADMIN.S, await r.json()); ADMIN.apply(); }
  };
  let tok = ''; await mod(false);

  // 4. admin: real login (JWT) and live analytics from every visitor
  const sha = async x => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)))].map(c => c.toString(16).padStart(2, '0')).join('');
  const sync = async () => {
    const r = await fetch(A + '/admin/events?days=90', { headers: { Authorization: 'Bearer ' + tok } });
    if (!r.ok) return; const d = await r.json(); ST.d.ev = d.events; ST.d.s = d.sessions;
  };
  const login = ADMIN.login;
  ADMIN.login = async () => {
    const u = $('au').value, p = $('ap').value;
    const r = await fetch(A + '/admin/login', { method: 'POST', headers: J, body: JSON.stringify({ username: u, password: p }) });
    if (!r.ok) { $('ae').textContent = 'Wrong credentials'; return; }
    tok = (await r.json()).token; window._rahalAdminAuthed = true; localStorage.setItem('rahal_admin_pw', await sha(p));
    await sync(); await mod(true); let last = JSON.stringify(ADMIN.S);
    setInterval(() => { const c = JSON.stringify(ADMIN.S); if (c !== last) { last = c; send('PUT', '/admin/moderation', ADMIN.S, { Authorization: 'Bearer ' + tok }); } }, 1500);
    return login();
  };
  const go = ADMIN.go; ADMIN.go = async t => { if (tok && (t === 'stats' || t === 'dash')) await sync(); return go(t); };
  ST.log('mode', 'web');
})();
