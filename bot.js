// The bot of bot.html: plays the copy of the game the person is not holding, and says out loud what only its screen shows.
(() => {
  if (window.__B) return;
  const T = window.__trip, P = T.pair, R = T.rem, MY = new URLSearchParams(location.search).get('bot'), hands = () => parent.__me !== MY;      // hands: the bot is playing this copy
  const K = { add: c => { if (hands()) T.keys.add(c); }, delete: c => { if (hands()) T.keys.delete(c); } }, dispatchEvent = e => { if (hands()) window.dispatchEvent(e); };
  const B = window.__B = { log: [], stats: {}, runs: [], done: false };
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), chance = p => Math.random() < (p === .5 ? .5 : p * .2);      // a good player: slips are rare
  const role = () => T.net.role === 'host' ? 'h' : 'g';
  const t0 = Date.now(), ts = () => ((Date.now() - t0) / 1000).toFixed(0).padStart(4);
  const log = m => { B.log.push(ts() + ' ' + m); if (B.log.length > 600) B.log.splice(0, 200); };
  let lastF = 0; requestAnimationFrame(function f() { lastF = performance.now(); requestAnimationFrame(f); }); setInterval(() => { const n = performance.now(); if (hands() && n - lastF > 70) T.step(n); }, 33);      // a covered page may be given fewer frames: keep it moving

  // ---- the voice call
  const voice = new BroadcastChannel('bots-voice' + (parent.__id || '')), mem = { gl: {} }; let heard = [];
  voice.onmessage = e => { heard.push(e.data); if (!hands()) tell(e.data); if (heard.length > 400) heard = heard.slice(-200); };
  const say = (o, d = rnd(700, 1300)) => setTimeout(() => voice.postMessage({ ...o, from: role() }), d);
  const lastHeard = (k, f = () => true) => { for (let i = heard.length - 1; i >= 0; i--) if (heard[i].k === k && f(heard[i])) return heard[i]; return null; };

  // ---- what the person hears from the bot, as a line at the bottom of the screen
  const bub = document.createElement('div'); bub.style.cssText = 'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);max-width:46vw;padding:7px 16px;border-radius:18px;background:rgba(14,15,34,.9);border:1.5px solid #ff8fc0;color:#fff;font-weight:700;font-size:.95rem;line-height:1.5;text-align:center;z-index:40;pointer-events:none;opacity:0;transition:opacity .2s'; document.body.appendChild(bub); let bubT = 0;
  const show = (s, ms) => { bub.textContent = (MY === 'h' ? 'ملك: ' : 'مالك: ') + s; bub.style.opacity = 1; clearTimeout(bubT); bubT = setTimeout(() => bub.style.opacity = 0, ms); };
  const CN = ['الزهري', 'الأزرق', 'الأصفر', 'البنفسجي', 'الأخضر', 'البرتقالي', 'الأبيض'], SN = ['أحمر', 'أزرق', 'أصفر', 'أخضر'], IN = ['نودلز', 'بيضة', 'بصل', 'سمك', 'لحمة'], WN = ['أحمر', 'أزرق', 'أصفر', 'أخضر', 'زهري'], ff = (m, f) => MY === 'g' ? f : m;
  const count = at => { [['٣…', 1700], ['٢…', 1150], ['١…', 600], [ff('اكبس!', 'اكبسي!'), 60]].forEach(([s, b]) => setTimeout(() => { if (!hands()) show(s, 900); }, Math.max(0, at - b - Date.now()))); };
  function tell(m) {
    const c = T.chal; if (!c || (m.gen != null && m.gen !== c.gen)) return; const s = c.peek ? c.peek() : {}, side = d => d > .5 ? 'عاليمين' : d < -.5 ? 'عالشمال' : 'بالنص';
    if (m.k === 'toy') show('بدنا الدبدوب ' + CN[m.i], 6000);
    else if (m.k === 'go') count(m.at);
    else if (m.k === 'col') show((m.i + 1) + '. ' + SN[m.ci], 15000);
    else if (m.k === 'ing') show([...new Map(heard.filter(q => q.k === 'ing' && q.gen === m.gen && q.n === m.n).map(q => [q.i, q.v]))].sort((a, b) => a[0] - b[0]).map(([i, v]) => (i + 1) + '. ' + IN[v]).join('  '), 60000);      // the whole order so far stays up
    else if (m.k === 'gl') { const rows = [...new Set((s.plats || []).filter(p => p.gl).map(p => Math.round(p.z0 * 10)))].sort((a, b) => b - a); if (m.z / 10 < P.z + .8) show('الصف ' + (rows.indexOf(m.z) + 1) + ': الزجاجة الآمنة ' + side(m.x), 12000); }
    else if (m.k === 'rock') show('صخرة ' + (Math.abs(m.X - s.x) < 1 ? 'قدّامنا دغري' : side(m.X - s.x)) + '!', 3000);
    else if (m.k === 'mv') { const o = []; for (let i = 1; i < m.cells.length; i++) { const dx = m.cells[i][0] - m.cells[i - 1][0], dz = m.cells[i][1] - m.cells[i - 1][1], w = dx > 0 ? 'يمين' : dx < 0 ? 'شمال' : dz > 0 ? 'تحت' : 'فوق', l = o[o.length - 1]; if (l && l[0] === w) l[1]++; else o.push([w, 1]); } show(o.length ? o.map(([w, n]) => n > 1 ? w + ' ×' + n : w).join('، ') : ff('استنّى مكانك', 'استنّي مكانك'), 7000); }
    else if (m.k === 'wires') show('الأسلاك بالترتيب: ' + m.cols.map(i => WN[i]).join('، '), 40000);
    else if (m.k === 'cut') show(ff('اقطع', 'اقطعي') + ' السلك رقم ' + (m.i + 1), 15000);
    else if (m.k === 'strip') show('الترتيب: ' + m.order.join('  '), 40000);
    else if (m.k === 'off') show(ff('انزل عن الدائرة لترجعلي المنصّة، وبس أركب وقّف عليها', 'انزلي عن الدائرة لترجعلي المنصّة، وبس أركب وقّفي عليها'), 6000);
    else if (m.k === 'hold') show(ff('وقّف عالدائرة البرتقالية لتمشي المنصّة', 'وقّفي عالدائرة البرتقالية لتمشي المنصّة'), 6000);
    else if (m.k === 'ride') show(ff('اركب إنت أول، أنا بوقف عالدائرة', 'اركبي إنتِ أول، أنا بوقف عالدائرة'), 6000);
  }

  // ---- hands
  const setK = (c, on) => { if (on) K.add(c); else K.delete(c); };
  const hold = (dx, dz) => { setK('ArrowRight', dx > .38); setK('ArrowLeft', dx < -.38); setK('ArrowDown', dz > .38); setK('ArrowUp', dz < -.38); };
  const go = (tx, tz, tol = .18) => { const dx = tx - P.x, dz = tz - P.z, q = Math.hypot(dx, dz); if (q < tol) { hold(0, 0); return q; } hold(dx / q, dz / q); return q; };
  let pressAt = 0;
  const press = (gap = 350, d0 = 60, d1 = 160) => { const n = Date.now(); if (n < pressAt || !hands()) return false; pressAt = n + gap; setTimeout(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' })); }, rnd(d0, d1)); return true; };
  const btnText = () => { const j = document.querySelector('#jump'); return j && !j.hidden ? j.innerText.trim() : ''; };

  // ---- cards
  const sched = new WeakSet(), hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const later = (card, ms, fn) => { if (sched.has(card)) return; sched.add(card); setTimeout(() => { if (!hands()) { sched.delete(card); return; } if (card.isConnected) fn(); }, ms); };      // the person took over in the meantime: it is theirs to answer
  function cards() {
    const cs = [...document.querySelectorAll('#cards > *')].filter(c => !c.classList.contains('out')), c = cs[cs.length - 1];
    if (!c) return false;
    if (c.classList.contains('tick') || c.classList.contains('seqc') || c.classList.contains('lockc')) return false;
    if (c.classList.contains('final')) { if (!B.done) { B.done = true; log('FINAL ' + c.innerText.replace(/\s+/g, ' ').slice(0, 90)); } return true; }
    const env = c.classList.contains('env') ? c : c.querySelector('.env');
    if (env) { later(c, rnd(900, 1600), () => env.click()); return true; }
    const opts = [...c.querySelectorAll('.opt')];
    if (opts.length) {
      const eb = (c.querySelector('.eyebrow') || {}).textContent || '', q = (c.querySelector('.q') || {}).textContent || '';
      later(c, rnd(1500, 3200), () => {
        const live = [...c.querySelectorAll('.opt')]; if (!live.length) return; let i;
        if (eb.startsWith('عن')) i = hash(q) % live.length;                                   // about me: my real answer
        else if (eb.startsWith('خمّن')) { i = hash(q) % live.length; if (chance(.3)) i = (i + 1 + (Math.random() * (live.length - 1) | 0)) % live.length; }      // a guess: usually right
        else i = Math.random() * live.length | 0;
        log('ANSWER ' + q.slice(0, 40) + ' -> ' + live[i].textContent); live[i].click();
      });
      return true;
    }
    const b = [...c.querySelectorAll('button')].find(x => !x.disabled);
    if (b) later(c, c.classList.contains('howc') ? rnd(1800, 3200) : c.querySelector('p') ? 2500 + c.innerText.length * 60 : rnd(900, 1900), () => { if (!b.disabled) { log('TAP ' + c.innerText.replace(/\s+/g, ' ').slice(0, 46) + ' [' + b.textContent + ']'); b.click(); } });
    return true;
  }

  // ---- geometry helpers
  const segD = (ax, az, bx, bz, px, pz) => { const vx = bx - ax, vz = bz - az, k = clamp(((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); return Math.hypot(ax + vx * k - px, az + vz * k - pz); };
  // a person leads a moving thing: aim where it will be, judged from how it has just moved
  const seen = {}, lead = (s, i) => { const o = s.toys[i], k = 't' + i, p = seen[k], now = Date.now(); let vx = 0, vz = 0; if (p && now - p.t < 400 && now > p.t) { vx = (o.x - p.x) / (now - p.t) * 1000; vz = (o.z - p.z) / (now - p.t) * 1000; if (p.vx != null) { vx = p.vx * .6 + vx * .4; vz = p.vz * .6 + vz * .4; } } seen[k] = { x: o.x, z: o.z, t: now, vx, vz }; const a = .32 + rnd(-.12, .12); return { x: o.x + vx * a, z: o.z + vz * a }; };
  const stat = id => B.stats[id] || (B.stats[id] = { fails: 0, rounds: 0 });

  const G = {
    // the red thread: the host calls a lantern, each takes one side of it; both watch the scissors on their tracks
    thread(c, s) {
      const lit = new Set(s.lit), mx = (P.x + R.x) / 2, mz = (P.z + R.z) / 2;
      if (mem.thLeft != null && mem.thGen === c.gen && s.left < mem.thLeft) { stat('thread').cuts = (stat('thread').cuts || 0) + 1; log('CUT (' + (mem.thNear || '?') + ') len ' + Math.hypot(P.x - R.x, P.z - R.z).toFixed(1) + ' lit ' + s.lit.length + '/' + s.ls.length); }
      { let who = 'hunter', bd = s.hunter ? segD(P.x, P.z, R.x, R.z, s.hunter.x, s.hunter.z) : 99; s.cuts.forEach((o, i) => { const q = segD(P.x, P.z, R.x, R.z, o.x, o.z); if (q < bd) { bd = q; who = 'scissor' + i; } }); mem.thNear = who; }      // what was nearest the thread just before
      mem.thLeft = s.left; mem.thGen = c.gen; stat('thread').lit = s.lit.length + '/' + s.ls.length;
      const dR = i => Math.hypot(s.ls[i].x - R.x, s.ls[i].z - R.z); let tg = mem.lp && mem.lp.gen === c.gen && !lit.has(mem.lp.i) ? mem.lp : null;
      { let b = -1; s.ls.forEach((L, i) => { if (!lit.has(i) && (b < 0 || dR(i) < dR(b))) b = i; }); if (b >= 0 && (!tg || dR(b) < dR(tg.i) - .9)) tg = mem.lp = { i: b, gen: c.gen }; }
      if (!tg) return void go(clamp(R.x + .8, -2.5, 2.5), R.z, .3);
      const L0 = s.ls[tg.i], sg = Math.hypot(L0.x - mx, L0.z - mz) > 2.6 ? (P.x >= R.x ? 1 : -1) : Math.abs(L0.x) > 1.15 ? (R.z > L0.z ? -1 : 1) : (R.x > L0.x ? -1 : 1);
      const L = s.ls[tg.i], side = Math.abs(L.x) > 1.15, hn = s.hunter;
      if (hn && (Math.hypot(L.x - hn.x, L.z - hn.z) < 1.5 || (segD(P.x, P.z, R.x, R.z, hn.x, hn.z) < 1.5 && s.off <= 0))) mem.lure = Date.now() + 2200;      // it is on us: walk off, it is slow      // the purple pair is slow: draw it away from the lantern, then come back
      const far = Math.hypot(L.x - mx, L.z - mz) > 2.6;      // walk there close together, spread out only at the lantern
      let wx = far ? L.x + sg * .7 : side ? L.x : L.x + sg * 1.35, wz = far ? L.z : side ? L.z + sg * 1.35 : L.z;
      if (hn && Date.now() < (mem.lure || 0) && Math.hypot(L.x - hn.x, L.z - hn.z) < 3.4) { wz = hn.z > mz ? -13 : 6.5; wx = sg * .8; if (Math.abs(wz - mz) < 2) { wz = wz < -3 ? 6.5 : -13; wx = (hn.x > 0 ? -2.3 : 2.3) + sg * .3; } }      // away from it down the street; cornered: slip past along the far wall
      // of the ways I could step now, take the one nearest my spot that keeps the thread clear for the next moment (seen a little late, and not every glance catches everything)
      const pred = [], late = .2 * s.DIFF; for (let t = 0; t <= .85; t += .17) for (const k of s.cs) { const q = Math.sin((s.T - late + t * s.DIFF) * k.sp + k.ph); pred.push([k.x + k.ax * q, k.z + k.az * q, t]); }
      if (hn) pred.push([hn.x, hn.z, 0], [hn.x + (mx - hn.x) * .25, hn.z + (mz - hn.z) * .25, .5]);
      if (!mem.thLook || Date.now() > mem.thLook) { mem.thLook = Date.now() + 600; mem.thAlert = !chance(.14); }      // every so often the eyes are on the lantern, not on the scissors
      const risk = (x, z) => { if (!mem.thAlert) return 0; let r = 0; for (const [px, pz, t] of pred) { const q = segD(x, z, R.x, R.z, px, pz); if (q < .8) r += (.8 - q) * (1.3 - t); } return r; };
      const dw = Math.hypot(wx - P.x, wz - P.z) || 1, cands = [[0, 0], [(wx - P.x) / dw, (wz - P.z) / dw]]; for (let a = 0; a < 8; a++) cands.push([Math.cos(a * Math.PI / 4), Math.sin(a * Math.PI / 4)]);
      let best = cands[0], bs = 1e9; for (const cd of cands) { const st = cd === cands[1] ? Math.min(.6, dw) : cd[0] || cd[1] ? .6 : 0, x = clamp(P.x + cd[0] * st, -2.6, 2.6), z = clamp(P.z + cd[1] * st, -14, 8), v = (s.off > 0 ? 0 : risk(x, z) * 40) + Math.hypot(wx - x, wz - z); if (v < bs) { bs = v; best = cd; } }
      if (best === cands[0] || (best === cands[1] && dw < .2)) hold(0, 0); else hold(best[0], best[1]);
    },
    // the crane: he owns left-right, she owns forward-back; he calls the plush
    claw(c, s) {
      stat('claw').n = s.n; stat('claw').coins = s.coins; const now = Date.now();
      if (mem.clawCoins != null && mem.clawGen === c.gen && s.coins < mem.clawCoins) log('DROP -> ' + (s.n > mem.clawN ? 'caught' : 'missed') + ', tries left ' + s.coins); mem.clawCoins = s.coins; mem.clawN = s.n; mem.clawGen = c.gen;
      if (s.phase !== 'aim' || s.want == null) return void hold(0, 0); const pr = s.rdy[role() === 'h' ? 'g' : 'h'];
      if (s.sees && mem.clawSaid !== c.gen + ':' + s.n + ':' + s.coins) { mem.clawSaid = c.gen + ':' + s.n + ':' + s.coins; say({ k: 'toy', gen: c.gen, n: s.n, i: s.want }, rnd(700, 1300)); }      // the one who sees the arrow calls the colour
      const m = s.sees ? { i: s.want } : lastHeard('toy', x => x.gen === c.gen && x.n === s.n); if (!m) return void hold(0, 0);
      const o = s.toys[m.i], k = 'c' + m.i, p = seen[k]; let vx = 0, vz = 0; if (p && now - p.t < 400 && now > p.t) { vx = (o.x - p.x) / (now - p.t) * 1000; vz = (o.z - p.z) / (now - p.t) * 1000; if (p.vx != null) { vx = p.vx * .6 + vx * .4; vz = p.vz * .6 + vz * .4; } } seen[k] = { x: o.x, z: o.z, t: now, vx, vz };
      if (!mem.clawLead || now > mem.clawLead.t) mem.clawLead = { t: now + 700, a: .08 + rnd(-.08, .08) };      // it takes a moment to fall: aim ahead of the plush, by feel
      const tx = o.x + vx * mem.clawLead.a, tz = o.z + vz * mem.clawLead.a, q = role() === 'h' ? Math.abs(tx - P.x) : Math.abs(tz - P.z);
      if (role() === 'h') go(tx, P.z, .1); else go(P.x, tz, .1);
      if (pr && T.hostNow() - pr < 550 && mem.clawR !== pr && q < .55) { mem.clawR = pr; press(300, 0, 40); return; }      // the other one has pressed: press with them
      const g3 = lastHeard('go', x => x.gen === c.gen && x.n === s.n && x.coins === s.coins && now - x.at < 1500);
      if (g3) { if (mem.clawSeen !== g3.at) { mem.clawSeen = g3.at; mem.clawOff = rnd(-50, 60); } if (now >= g3.at + mem.clawOff && mem.clawPressed !== g3.at) { mem.clawPressed = g3.at; press(300, 0, 50); } return; }      // "three, two, one": each presses about on the count
      if (role() === 'g') { if (q < .3 && now > (mem.clawOk || 0)) { mem.clawOk = now + 800; say({ k: 'ok', gen: c.gen, n: s.n, at: now }, rnd(150, 350)); } }
      else { const ok = lastHeard('ok', x => x.gen === c.gen && x.n === s.n); if (q < .3 && ok && now - ok.at < 1600 && now > (mem.clawGo || 0)) { mem.clawGo = now + 3400; const msg = { k: 'go', gen: c.gen, n: s.n, coins: s.coins, at: now + 1750, from: 'h' }; voice.postMessage(msg); heard.push(msg); if (!hands()) count(msg.at); } }
    },
    // colour order: she reads it out colour by colour while it shows, uses her second look, then goes from memory; he steps
    simon(c, s) {
      const NM = ['أحمر', 'أزرق', 'أصفر', 'أخضر'], TX = [-2.1, -.7, .7, 2.1];
      if (!s.stepper) {
        hold(0, 0); const cardEl = [...document.querySelectorAll('.seqc')].filter(e => !e.classList.contains('out')).pop(); if (!cardEl) return;
        if (mem.simGen !== c.gen) { mem.simGen = c.gen; mem.simI = s.idx; mem.simAt = Date.now() + rnd(1300, 1900); mem.simKnow = 0; }
        const row = cardEl.querySelector('.seq'), hid = row.classList.contains('hid'), bt = cardEl.querySelector('button'), seq = [...row.querySelectorAll('span')].map(e => NM.findIndex(n => e.textContent.includes(n)));
        if (!hid) mem.simKnow = Math.max(mem.simKnow, Math.min(seq.length, mem.simI + 3));      // while it shows she keeps the next few in her head
        if (!hands()) mem.simKnow = seq.length; if (Date.now() < mem.simAt || mem.simI >= seq.length || mem.simI > s.idx + (hands() ? 0 : 1)) return;      // never more than one colour ahead of his feet
        if (hid && mem.simI >= mem.simKnow) { if (bt.textContent.includes('شوفي')) { log('LOOKS again at ' + mem.simI + '/' + seq.length); bt.click(); mem.simAt = Date.now() + rnd(700, 1100); return; } }
        let ci = seq[mem.simI]; if (hid && mem.simI >= mem.simKnow && chance(.45)) { ci = (ci + 1 + (Math.random() * 3 | 0)) % 4; log('MISREMEMBERS colour ' + (mem.simI + 1)); }
        say({ k: 'col', gen: c.gen, i: mem.simI, ci }, rnd(250, 500)); mem.simI++; mem.simAt = Date.now() + rnd(1250, 1750);
      } else {
        const m = lastHeard('col', x => x.gen === c.gen && x.i === s.idx); if (!m) return void go(P.x, -35.2, .4);
        if (mem.simTile !== c.gen + ':' + s.idx) { mem.simTile = c.gen + ':' + s.idx; mem.simCi = chance(.025) ? clamp(m.ci + (chance(.5) ? 1 : -1), 0, 3) : m.ci; }
        if (!mem.simMap || mem.simMap.gen !== c.gen) { const pm = [...(c.d.perm || [0, 1, 2, 3])]; if (c.d.round && chance(.12)) { const a = Math.random() * 4 | 0, b = (a + 1) % 4; [pm[a], pm[b]] = [pm[b], pm[a]]; log('MIXES UP two dark tiles'); } mem.simMap = { gen: c.gen, pm }; }      // where he believes each colour is, once the tiles have gone dark
        const q = go(TX[mem.simMap.pm.indexOf(mem.simCi)], -36.9, .22); if (q < .3 && mem.simStep !== mem.simTile) { if (press(500)) { const key = mem.simTile; mem.simStep = key; setTimeout(() => { if (mem.simStep === key) mem.simStep = ''; }, 1400); } }
      }
    },
    // the star race: he calls the star, both go to it and carry it home side by side; box the rival in when he carries one close by
    stars(c, s) {
      stat('stars').score = s.mine + '-' + s.hisN; const OUR = [0, -45.6], HIS = [0, -58.6], sg = P.x >= R.x ? 1 : -1, mx = (P.x + R.x) / 2, mz = (P.z + R.z) / 2, len = Math.hypot(P.x - R.x, P.z - R.z);
      if (s.ours) {
        const dMe = Math.hypot(P.x - OUR[0], P.z - OUR[1]), dOt = Math.hypot(R.x - OUR[0], R.z - OUR[1]);
        if (len > 2.3 && dMe < dOt) return void hold(0, 0);                         // I am ahead: wait for the other one
        const rd = Math.hypot(s.rv.x - mx, s.rv.z - mz); let ox = 0; if (!s.his && rd < 3 && s.rv.z < mz + 1) ox = s.rv.x > mx ? -1.2 : 1.2;      // he is coming for it: swing wide of him
        return void go(clamp(OUR[0] + sg * .55 + (dMe > 2.5 ? ox : 0), -2.6, 2.6), OUR[1] + .1, .2);
      }
      const all = [...s.free, ...s.fall.filter(f => f.in < 1500)];
      let m = null; if (s.his && Math.hypot(s.rv.x - R.x, s.rv.z - R.z) < 2.6) m = { box: true }; else { let best = null, bd = 99; for (const st of all) { const v = Math.hypot(st.x - R.x, st.z - R.z) - (mem.st && mem.st.x === st.x && mem.st.z === st.z ? .8 : 0); if (v < bd) { bd = v; best = st; } } mem.st = m = best && { x: best.x, z: best.z }; }      // the star the person is making for
      if (m && m.box && s.his) { const dx = HIS[0] - s.rv.x, dz = HIS[1] - s.rv.z, q = Math.hypot(dx, dz) || 1; return void go(clamp(s.rv.x + dx / q * 1.2 + sg * .5, -2.6, 2.6), s.rv.z + dz / q * 1.2, .2); }
      const tg = m && m.x != null && all.find(st => Math.abs(st.x - m.x) < .05 && Math.abs(st.z - m.z) < .05);
      if (tg) return void go(clamp(tg.x + sg * .5, -2.6, 2.6), tg.z, .2);
      return void go(clamp(R.x + sg * .9, -2.6, 2.6), R.z, .5);
    },
    // crossing: watch the lanes ahead and go when the way through is open
    cars(c, s) {
      const STRIP = [0, 4, 8, 12, 16], myx = s.col * 1.2, nextStrip = STRIP[s.cp + 1];
      if (mem.carRow != null && mem.carGen === c.gen && s.row < mem.carRow && s.row === STRIP[s.cp] && Date.now() > (mem.carBack || 0)) { stat('cars').hits = (stat('cars').hits || 0) + 1; log('HIT (street ' + (s.cp + 1) + ', was on lane row ' + mem.carRow + ')'); mem.carAt = Date.now() + rnd(700, 1200); }
      mem.carRow = s.row; mem.carGen = c.gen;
      if (s.hop || s.cool > 0 || Date.now() < (mem.carAt || 0)) return; if (nextStrip == null || s.row >= nextStrip) return;
      const M = 1.8, lane = r => s.lanes.find(L => L.r === r), xs = (L, t) => { const Tt = s.T + t * s.DIFF, out = []; for (let i = 0; i < L.n; i++) out.push((((Tt * L.v + L.off + i * L.gap) % L.span) + L.span) % L.span - L.span / 2); return out; };
      const clear = (r, a, b, m = M) => { const L = lane(r); if (!L) return true; for (let t = a; t <= b + .001; t += .04) if (xs(L, t).some(x => Math.abs(x - myx) < m)) return false; return true; };
      const until = (r, t) => { const L = lane(r); if (!L) return 99; for (let q = t; q < t + 2.4; q += .04) if (xs(L, q).some(x => Math.abs(x - myx) < M)) return q; return t + 2.4; };      // how long that lane stays empty at my column
      // step in right behind a car, and only if the next lane will open while this one is still empty (a person judges two lanes ahead, not the whole street)
      const canGo = (r, t, depth) => { if (!lane(r)) return true; const su = until(r, t); if (su - t < .45) return false; if (depth <= 0) return true; for (let t2 = t + .3; t2 <= su - .3; t2 += .1) if (canGo(r + 1, t2, depth - 1)) return true; return false; };
      if (canGo(s.row + 1, .12 + rnd(-.06, .1), 1)) { if (press(170)) mem.carAt = Date.now() + rnd(90, 240); return; }
      if (lane(s.row) && !clear(s.row, 0, .5, 1.7) && s.row - 1 >= STRIP[s.cp] && clear(s.row - 1, .08, .7)) { K.add('ArrowDown'); setTimeout(() => K.delete('ArrowDown'), 110); mem.carAt = Date.now() + 260; mem.carBack = Date.now() + 600; }
    },
    // the ramen stall: he reads the ticket out and fills the bowl; she fetches from the crates
    ramen(c, s) {
      const ING = ['نودلز', 'بيضة', 'بصل', 'سمك', 'لحمة'], CZ = [-88, -89.75, -91.5, -93.25, -95], SZ = [-89.5, -91.5, -93.5], lbl = btnText(); stat('ramen').lives = s.lives; stat('ramen').n = s.n;
      if (role() === 'h') {
        const sp = [...document.querySelectorAll('.tick .ord span')], names = sp.map(e => ING.findIndex(n => e.textContent.includes(n)));
        if (names.length && names.every(i => i >= 0) && mem.ordSaid !== c.gen + ':' + s.n) { mem.ordSaid = c.gen + ':' + s.n; log('READS order ' + (s.n + 1) + ': ' + names.map(i => ING[i]).join(' ')); names.forEach((v, i) => say({ k: 'ing', gen: c.gen, n: s.n, i, v }, 1300 + i * 1200 + rnd(0, 400))); }
        const need = names[s.bowl.length];
        if (s.held.h >= 0) { if (s.held.h === need) { if (go(1.6, -91.6, .3) < .5 && lbl.includes('بالزبدية')) press(500); } else if (go(1.6, -88.2, .3) < .5 && lbl.includes('ارمي')) press(500); return; }
        const rest = names.slice(s.bowl.length); let si = s.slots.indexOf(need); if (si < 0) si = s.slots.findIndex(v => v >= 0 && (() => { const k = rest.indexOf(v); if (k >= 0) rest.splice(k, 1); return k < 0; })()); if (si < 0 && !s.slots.includes(-1)) si = 0; /* a counter full of things for later: make room */ if (si < 0) return void go(1.1, -91.5, .4);      // something on the counter that this ticket does not want: take it to the bin
        if (go(.85, SZ[si], .25) < .45 && lbl.startsWith('خد')) press(500);
      } else {
        const told = [...new Map(heard.filter(m => m.k === 'ing' && m.gen === c.gen && m.n === s.n).map(m => [m.i, m.v]))].sort((a, b) => a[0] - b[0]).map(a => a[1]);
        if (mem.fetchKey !== c.gen + ':' + s.n) { mem.fetchKey = c.gen + ':' + s.n; mem.fetched = 0; mem.putPending = false; mem.pickV = null; }
        if (s.held.g >= 0) { const free = s.slots.indexOf(-1); if (free < 0) return void hold(0, 0); if (go(-.85, SZ[free], .25) < .45 && lbl.startsWith('حطّي')) { if (press(500)) mem.putPending = true; } return; }
        if (mem.putPending) { mem.putPending = false; mem.pickV = null; }
        const still = told.slice(s.bowl.length), pipe = s.slots.filter(q => q >= 0); if (s.held.h >= 0) pipe.push(s.held.h); for (const q of pipe) { const k = still.indexOf(q); if (k >= 0) still.splice(k, 1); }      // she sees the counter and the bowl, so she knows what is still missing
        const v = still[0]; if (v == null) return void go(-1.3, -91.5, .4);
        if (mem.pickV == null) { mem.pickV = chance(.04) ? clamp(v + (chance(.5) ? 1 : -1), 0, 4) : v; if (mem.pickV !== v) log('GRABS the wrong crate'); }
        if (go(-1.7, CZ[mem.pickV], .25) < .45 && lbl.startsWith('خدي')) press(500);
      }
    },
    // the drone rally: get under the ball, and place the bat so the return crosses the drone
    guard(c, s) {
      stat('guard').hp = s.hp; stat('guard').lives = s.lives; const lg = s.leg; if (!lg) return void go(0, P.z, .3);
      const owner = lg.vz > 0 ? 'h' : 'g', dest = lg.vz > 0 ? s.ZH : s.ZG, tEnd = (dest - lg.z) / lg.vz, xEnd = s.fold(lg.x + lg.vx * tEnd);
      if (owner !== role()) return void go(clamp(xEnd * .3, -3, 3), P.z, .4);
      if (mem.aimLeg !== lg.n) {
        mem.aimLeg = lg.n; mem.aimAt = Date.now() + rnd(180, 320);      // a beat to read where it is going
        const sp = clamp(Math.abs(lg.vz) * 1.04, s.V0, s.V0 * 1.45), tM = Math.abs(s.ZH - s.ZG) / 2 / sp, tArr = lg.t + tEnd * 1000; let bo = 0, be = 99;
        for (let off = -.8; off <= .81; off += .1) { const vx = off / s.HIT * sp * .6, e = Math.abs(s.fold(xEnd + vx * tM) - s.droneX(tArr + tM * 1000)); if (e < be) { be = e; bo = off; } }
        mem.aimOff = clamp(bo + rnd(-.35, .35), -.9, .9); mem.aimErr = rnd(-.3, .3);
      }
      if (Date.now() < mem.aimAt) return void hold(0, 0);
      go(clamp(xEnd + mem.aimErr * Math.min(1, tEnd) - mem.aimOff, -3.5, 3.5), P.z, .1);
    },
    // the tilting floor: both lean the same way; ease off as the ball nears the socket
    tilt(c, s) {
      stat('tilt').got = s.got; stat('tilt').lives = s.lives; if (s.dead || !s.tg) return void go(0, s.CZ, .4);
      let ux = (s.tg.x - s.b.x) * .38 - s.b.vx * .85, uz = (s.tg.z - s.b.z) * .38 - s.b.vz * .85;      // people lean a little, not all the way to the edge
      for (const p of s.pits) { const dx = s.b.x - p.x, dz = s.b.z - p.z, d = Math.hypot(dx, dz); if (d < 1.2) { ux += dx / d * (1.2 - d) * 1.5; uz += dz / d * (1.2 - d) * 1.5; } }
      const l = Math.hypot(ux, uz); if (l > 1) { ux /= l; uz /= l; }
      if (!mem.tiltJ || Date.now() > mem.tiltJ.t) mem.tiltJ = { t: Date.now() + 500, x: rnd(-.3, .3), z: rnd(-.3, .3) };
      go(clamp(ux * 2.3 + mem.tiltJ.x, -s.B + .35, s.B - .35), s.CZ + clamp(uz * 2.3 + mem.tiltJ.z, -s.B + .35, s.B - .35), .25);
    },
    // the platforms up to the roof
    sky(c, s) {
      stat('sky').falls = s.falls; stat('sky').cp = s.myCp;
      const me = role(), plats = s.plats, cur = s.stand, inb = (p, x, z, m = .15) => Math.abs(x - p.x) < p.w / 2 + m && Math.abs(z - p.z) < p.d / 2 + m, key = p => Math.round(p.z0 * 10);
      for (const p of plats) if (p.gl && p.gl.see === me && p.gl.safe && !mem.gl['s' + key(p)] && P.z - p.z < 7) { mem.gl['s' + key(p)] = 1; say({ k: 'gl', z: key(p), x: p.x0 }, rnd(600, 1300)); }
      const knowSafe = p => p.gl.see === me ? p.gl.safe : !!lastHeard('gl', m => m.z === key(p) && m.x === p.x0);
      const usable = p => (!p.inv || p.goal) && !(p.only && p.only !== me) && !(p.gl && !knowSafe(p));
      const sidePad = p => p.pad != null && p.w === 1.3, tip = k => { if (Date.now() > (mem.skyTip || 0)) { mem.skyTip = Date.now() + 7000; say({ k }, 300); } };
      if (!cur) { const tg = mem.skyTg; if (tg) { const g = tg.bounce && P.y > tg.y + .6 ? plats.find(p => p.goal) : tg; go(g.x, g.z, .12); } return; }
      // holding a pad for the other one: stay until they are past the step it opens
      if (cur.pad != null) { const Q = plats.find(p => p.need != null && (Array.isArray(p.need) ? p.need.includes(cur.pad) : p.need === cur.pad) && !(p.only === me)); if (Q && R.z > Q.z - Q.d / 2 - .25) return void go(cur.x, cur.z, .18); }
      let tg = null;
      for (const D of plats.filter(p => p.drv)) {
        const i = plats.indexOf(D), N = plats[i - 2], Pa = plats[i - 1], F = plats[i + 1], Pb = plats[i + 2], up = D.drv.ax === 'y';
        const crossed = q => q.z < F.z + F.d / 2 + .25 && (!up || (q.y || 0) > F.y - .6), onD = q => inb(D, q.x, q.z, .1) && Math.abs((q.y || 0) - D.y) < .6;
        const meX = crossed({ x: P.x, y: P.y, z: P.z }), otX = crossed(R); if (meX && otX) { if (cur === Pb) return void go(F.x, F.z, .2); continue; }
        if (!(cur === N || cur === Pa || cur === D || cur === F || cur === Pb)) { if (meX && !otX && cur.z < F.z - .6) tg = plats.filter(p => usable(p) && !sidePad(p) && p.z > cur.z + .6 && p.z <= F.z + .1).sort((a, b) => a.z - b.z)[0] || null; break; }      /* the other one fell back behind the lift: go back and hold the pad for them */      // not there yet: the ordinary way gets me to the dock
        const first = me === 'h', u = D.u || 0;
        if (cur === D) { if (u > .97) { tg = F; break; } if (u < .03 && mem.skyWaitD && Date.now() > mem.skyWaitD + 9000) { mem.skyWaitD = 0; tg = N; break; } if (!mem.skyWaitD) mem.skyWaitD = Date.now(); else if (u < .03 && Date.now() > mem.skyWaitD + 2500) tip('hold'); return void go(D.x, D.z, .15); }
        mem.skyWaitD = 0;
        if (!meX) {
          const myTurn = first ? !onD(R) : otX;
          if (myTurn) { if (cur === Pa) return void go(N.x, N.z, .2); if (cur === N) { if (u < .04) { tg = D; break; } if (inb(Pa, R.x, R.z, .16)) tip('off'); return void go(N.x, N.z - .2, .2); } }
          else { if (onD(R)) return void go(Pa.x, Pa.z, .15); if (inb(Pa, R.x, R.z, .16)) tip('ride'); return void go(N.x + (cur === Pa ? 0 : .7), N.z + .2, .2); }      // she holds the near pad while he rides
        } else {
          if (onD(R) || (cur === Pb && u > .05 && !otX)) return void go(Pb.x, Pb.z, .15);      // across: hold the far pad for the other one
          return void go(F.x - .5, F.z, .2);
        }
        break;
      }
      if (!tg && me === 'h' && !sidePad(cur)) { const sp = plats.find(p => sidePad(p) && !inb(p, R.x, R.z, .16) && Math.abs(p.z - cur.z) < .6 && plats.some(q => q.need != null && (Array.isArray(q.need) ? q.need.includes(p.pad) : q.need === p.pad) && R.z > q.z - q.d / 2 - .25)); if (sp) tg = sp; }      /* the other one has not crossed yet: hold the bridge open for them */
      if (!tg) { const cand = plats.filter(p => usable(p) && !sidePad(p) && p.z < cur.z - .6); cand.sort((a, b) => b.z - a.z); tg = cand[0]; if (tg && tg.gl) { const row = plats.filter(p => p.gl && key(p) === key(tg)); tg = row.find(knowSafe) || null; } }
      if (!tg) return void hold(0, 0);
      if (mem.skyTg !== tg) { mem.skyTg = tg; mem.skyThink = Date.now() + rnd(150, 450); mem.skyJit = rnd(-.25, .2); }
      if (Date.now() < mem.skyThink) return void hold(0, 0); if (Date.now() > mem.skyThink + 1800) { mem.skyThink = Date.now(); mem.skyJit = rnd(-.2, .2); }
      const dx = tg.x - P.x, dz = tg.z - P.z, q = Math.hypot(dx, dz) || 1, nx = P.x + dx / q * .32, nz = P.z + dz / q * .32;
      if (inb(cur, nx, nz, .05 + mem.skyJit * .3)) return void go(tg.x, tg.z, .12);
      const ex = Math.max(0, Math.abs(P.x - tg.x) - tg.w / 2), ez = Math.max(0, Math.abs(P.z - tg.z) - tg.d / 2), gap = Math.hypot(ex, ez);
      if (tg.solid && gap < (tg.mv ? 2.1 : 2.6) + mem.skyJit && tg.y - cur.y < 1) { go(tg.x, tg.z, .12); press(300, 10, 70); } else hold(0, 0);
    },
    // the festival drums: hit what arrives at the ring, a little early or late, now and then the wrong side
    taiko(c, s) {
      const st = stat('taiko'); st.gauge = Math.round(s.gauge); st.ok = s.done; st.miss = s.miss; st.low = Math.min(st.low == null ? 100 : st.low, st.gauge);
      if (mem.tkGen !== c.gen) { mem.tkGen = c.gen; mem.tk = new Set(); }
      const gs = () => (rnd(-1, 1) + rnd(-1, 1) + rnd(-1, 1)) * 24;
      for (const n of s.next) { if (mem.tk.has(n.i) || n.t - s.now > 700) continue; mem.tk.add(n.i); if (chance(.03)) continue; let k = n.k === 2 ? (chance(.5) ? 1 : 0) : n.k; if (n.k !== 2 && chance(.035)) k = 1 - k; setTimeout(() => dispatchEvent(new KeyboardEvent('keydown', { code: k ? 'KeyF' : 'KeyJ' })), Math.max(0, n.t - s.now + 14 + gs())); }
    },
    // the boat: each calls the rocks only they can see; both pull on the count unless the boat has to turn
    boat(c, s) {
      const st = stat('boat'); st.s = Math.round(s.s); st.lives = s.lives; const me = role(), now = Date.now(); if (mem.btGen !== c.gen) { mem.btGen = c.gen; mem.btSaid = new Set(); mem.btAt = 0; }
      if (mem.btL != null && s.lives < mem.btL && mem.btG === c.gen) { st.hits = (st.hits || 0) + 1; log('BUMP at ' + s.s.toFixed(0)); } mem.btL = s.lives; mem.btG = c.gen;
      for (const r of s.rocks) if (r.see === me && r.s - s.s < 13 && !mem.btSaid.has(r.s)) { mem.btSaid.add(r.s); say({ k: 'rock', gen: c.gen, s: r.s, X: r.X + rnd(-.4, .4), r: r.r }, rnd(600, 1200)); }
      const known = s.rocks.map(r => ({ s: r.s, X: r.X, r: r.r })); for (const m of heard) if (m.k === 'rock' && m.gen === c.gen && !known.some(r => Math.abs(r.s - m.s) < .05)) known.push(m);
      let tx = s.cx(s.s + 6) * .8 + s.cx(s.s + 2) * .2; for (const r of known.sort((a, b) => a.s - b.s)) { const ds = r.s - s.s; if (ds < .3 || ds > 9) continue; if (Math.abs(r.X - tx) < r.r + 1.5) { const L = r.X - r.r - 1.6, R1 = r.X + r.r + 1.6, C = s.cx(r.s); tx = L > C - s.HW + 1 && (Math.abs(L - s.x) < Math.abs(R1 - s.x) || R1 > C + s.HW - 1) ? L : R1; break; } }
      const want = clamp((tx - s.x) * .28, -.6, .6), er = (want - s.a - s.w * .3) * (me === 'h' ? 1 : -1); if (now < mem.btAt) return;
      if (er < -.38) { mem.btAt = now + rnd(420, 560); setTimeout(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown' })), rnd(40, 120)); setTimeout(() => K.delete('ArrowDown'), 200); return; }
      if (er > .13 || (er > -.13 && now % 900 < 120)) { if (press(400)) mem.btAt = now + rnd(400, 520); }
    },
    // the dark passage: whoever has the map says the next few turns and minds the robots; whoever walks follows what was said
    maze(c, s) {
      const st = stat('maze'); if (mem.mzGen !== c.gen) { mem.mzGen = c.gen; mem.mzK = null; mem.mzF = 0; } st.lives = s.lives; st.keys = s.got.length; if (mem.mzL != null && mem.mzG === c.gen && s.lives < mem.mzL) { st.caught = (st.caught || 0) + 1; log('CAUGHT'); } mem.mzL = s.lives; mem.mzG = c.gen; const now = Date.now();
      const nb = (i, j) => { const o = []; if (i < s.W - 1 && s.rOpen(i, j)) o.push([i + 1, j]); if (i > 0 && s.rOpen(i - 1, j)) o.push([i - 1, j]); if (j < s.H - 1 && s.dOpen(i, j)) o.push([i, j + 1]); if (j > 0 && s.dOpen(i, j - 1)) o.push([i, j - 1]); return o; };
      const bfs = (a, goals, bad) => { const pv = { [a]: null }, dep = { [a]: 0 }, q = [a]; while (q.length) { const n = q.shift(); if (goals.some(g => g[0] === n[0] && g[1] === n[1])) { const o = []; let k = n; while (k) { o.unshift(k); k = pv[k]; } return o; } for (const m of nb(...n)) if (!(m in pv) && !(dep[n] < 3 && bad(m))) { pv[m] = n; dep[m] = dep[n] + 1; q.push(m); } } return null; };
      if (s.full || s.both) {      // guiding the other one
        const near = s.bots.some(b => b.on && Math.hypot(b.x - R.x, b.z - R.z) < 1.35); if (near && !s.frozen && s.left > 0) { if (!mem.mzF) mem.mzF = now + rnd(200, 450); else if (now > mem.mzF) { mem.mzF = 0; press(900); log('FREEZE'); } } else mem.mzF = 0;
        if (now > (mem.mzT || 0)) {
          mem.mzT = now + 450; const at = s.cellOf(R.x, R.z), left = s.keys.filter((k, i) => !s.got.includes(i)), goals = left.length ? left : [s.exit], bad = ([i, j]) => { if (s.frozen) return false; const [x, z] = s.ctr(i, j); return s.bots.some(b => b.on && Math.hypot(b.x - x, b.z - z) < 1.5); };
          const p = bfs(at, goals, bad), cells = p ? p.slice(0, 5) : [at], key = cells.join('|'); if (mem.mzK !== key) { mem.mzK = key; say({ k: 'mv', gen: c.gen, cells }, rnd(350, 700)); }
        }
      }
      if (s.walks && !s.out) {
        const m = lastHeard('mv', x => x.gen === c.gen); if (!m) return void hold(0, 0); const at = s.cellOf(P.x, P.z), i = m.cells.findIndex(q => q[0] === at[0] && q[1] === at[1]), nx = m.cells[i < 0 ? 0 : Math.min(i + 1, m.cells.length - 1)], ctrd = s.ctr(...at), t = s.ctr(...nx);
        if (i < 0 && Math.abs(nx[0] - at[0]) + Math.abs(nx[1] - at[1]) > 1) return void go(ctrd[0], ctrd[1], .1);
        if (nx[0] !== at[0] && Math.abs(P.z - ctrd[1]) > .14) return void go(P.x, ctrd[1], .08); if (nx[1] !== at[1] && Math.abs(P.x - ctrd[0]) > .14) return void go(ctrd[0], P.z, .08); go(t[0], t[1], .1);
      } else hold(0, 0);
    },
    // the cage locks: one describes, the other reads the manual
    lock(c, s) {
      const card = document.querySelector('.lockc'); if (!card) return; const now = Date.now();
      if (mem.lockGen !== c.gen) { mem.lockGen = c.gen; mem.lockSaid = false; mem.lockDid = false; mem.lockT = now + rnd(2500, 4000); }
      if (now < mem.lockT) return;
      const wires = [...card.querySelectorAll('.wr')], syms = [...card.querySelectorAll('.sym')], strip = [...card.querySelectorAll('.strip b')].map(e => e.textContent);
      const WC = ['#ff4f5e', '#4aa8ff', '#ffe45c', '#62e08a', '#ff8fc8'];
      if (!hands()) mem.lockDid = true; if (wires.length) {
        if (!mem.lockSaid) { mem.lockSaid = true; const cols = wires.map(w => WC.indexOf(w.querySelector('.cb').getAttribute('stroke'))); log('DESCRIBES wires ' + cols.join(',')); say({ k: 'wires', gen: c.gen, cols }, rnd(3500, 6000)); }
        const m = lastHeard('cut', x => x.gen === c.gen); if (m && !mem.lockDid) { mem.lockDid = true; setTimeout(() => { if (T.chal !== c || !hands()) return; log('CUTS wire ' + (m.i + 1)); if (wires[m.i]) wires[m.i].dispatchEvent(new MouseEvent('click', { bubbles: true })); }, rnd(900, 1800)); }
      } else if (syms.length) {
        const m = lastHeard('strip', x => x.gen === c.gen); if (m && !mem.lockDid) { mem.lockDid = true; const order = m.order.filter(sy => syms.some(b => b.textContent === sy)); if (chance(.08) && order.length > 1) { const i = Math.random() * (order.length - 1) | 0; [order[i], order[i + 1]] = [order[i + 1], order[i]]; log('MISHEARS the order'); } order.forEach((sy, i) => setTimeout(() => { if (T.chal !== c || !hands()) return; const b = [...card.querySelectorAll('.sym')].find(x => x.textContent === sy); if (b && !b.disabled) b.click(); }, 1500 + i * 2200)); log('PRESSES ' + order.join(' ')); }
      } else if (strip.length) { if (!mem.lockSaid) { mem.lockSaid = true; say({ k: 'strip', gen: c.gen, order: strip }, rnd(7000, 12000)); } }
      else {      // the manual: work the answer out from the rules as written
        const m = lastHeard('wires', x => x.gen === c.gen); if (m && !mem.lockSaid) {
          mem.lockSaid = true; const w = m.cols, cnt = k => w.filter(x => x === k).length; let a;
          if (w.length === 4) { if (w[0] === w[3]) a = 2; else if (cnt(4)) { const i = w.indexOf(4); a = i === 3 ? 3 : i + 1; } else if (cnt(2) >= 2) a = w.indexOf(2); else a = 1; }
          else { if (!cnt(3)) a = 3; else if (w[2] === 0) a = 4; else { a = -1; for (let i = 0; i < 4; i++) if (w[i] === 1 && w[i + 1] === 1) { a = i; break; } if (a < 0) a = cnt(4) === 1 ? w.indexOf(4) : 0; } }
          if (chance(.05)) { a = (a + 1) % w.length; log('MISREADS the manual'); }
          log('MANUAL says cut ' + (a + 1)); say({ k: 'cut', gen: c.gen, i: a }, rnd(6000, 11000));      // reading four or five rules against what was just heard takes a person a while
        }
      }
    }
  };

  const LAG = { claw: 90, stars: 120, guard: 80, tilt: 120 }, hist = [];
  let lastGen = -1, lastId = '', began = 0, kissed = false, was = null;
  setInterval(() => {
    try {
      const c = T.chal; if (was !== hands()) { was = hands(); T.keys.clear(); for (const k in mem) delete mem[k]; mem.gl = {}; bub.style.opacity = 0; }      // the person took this copy, or gave it back
      if (c && c.gen !== lastGen) { lastGen = c.gen; bub.style.opacity = 0; mem.gl = {}; heard = heard.filter(m => m.k !== 'gl'); if (c.id !== lastId) { lastId = c.id; began = Date.now(); B.stats[c.id] = { fails: 0, rounds: 0 }; } B.stats[c.id].rounds++; if (c.d.fail) B.stats[c.id].fails++; log('BEGIN ' + c.id + (c.d.round != null ? ' r' + c.d.round : '') + (c.d.fail ? ' AFTER-FAIL' : '')); }
      if (!c && lastId) { const st = B.stats[lastId]; st.sec = Math.round((Date.now() - began) / 1000); B.runs.push({ id: lastId, ...st }); log('WON ' + lastId + ' ' + JSON.stringify(st)); lastId = ''; lastGen = -1; bub.style.opacity = 0; hold(0, 0); }
      if (hands() && cards()) { if (!c) { hold(0, 0); return; } }
      if (c) { let s = c.peek ? c.peek() : {}; const lag = LAG[c.id] || 0; if (lag) { hist.push({ t: Date.now(), g: c.gen, s }); while (hist.length > 1 && Date.now() - hist[1].t >= lag) hist.shift(); if (hist[0].g === c.gen) s = hist[0].s; } if (G[c.id]) G[c.id](c, s); return; }      // eyes and thumbs are not instant: act on what the screen showed a moment ago
      if (T.ctrl.on) { go(role() === 'h' ? -.4 : .4, Math.max(T.ctrl.zMin - 1, Math.min(P.z, R.z - .5)), .1); if (!kissed && T.net.on && Math.hypot(P.x - R.x, P.z - R.z) < 1.4 && P.z < -4) { kissed = true; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK' })); log('KISS'); } }
      else hold(0, 0);
    } catch (e) { log('BOT-ERROR ' + e.message); }
  }, 100);
  addEventListener('error', e => log('PAGE-ERROR ' + e.message)); addEventListener('unhandledrejection', e => log('PAGE-REJECT ' + (e.reason && e.reason.message)));
  log('bot ready');
})();
