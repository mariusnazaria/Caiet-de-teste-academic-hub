/* Generator de teste BAC — Academic Hub */
(function () {
  'use strict';
  const KEY = 'ahTestBuilder.v1';
  const MAX_TESTS = 40;
  const EX = EXERCISES;
  const byId = {};
  EX.forEach(e => (byId[e.id] = e));

  const POS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const NPOS = POS.length;
  const SECTIONS = [
    { pos: ['1', '2', '3', '4', '5'], name: 'Algebră' },
    { pos: ['6', '7', '8'], name: 'Geometrie' },
    { pos: ['9', '10'], name: 'Analiză matematică' },
    { pos: ['11', '12'], name: 'Elemente de combinatorică. Binomul lui Newton. Elemente de teoria probabilităților și statistică matematică' }
  ];
  const secOf = p => SECTIONS.find(s => s.pos.includes(p));
  const posLabel = p => p;
  const posTitle = p => (p === '10' ? '10 (a, b, c)' : p);
  const TOPIC_ORDER = [
    'Puteri și radicali', 'Numere complexe', 'Polinoame', 'Matrice și determinanți', 'Raționale', 'Iraționale',
    'Exponențiale', 'Logaritmi', 'Trigonometrie',
    'Triunghiuri', 'Patrulatere', 'Poligoane regulate', 'Cerc', 'Poliedre', 'Corpuri de rotație',
    'Șiruri', 'Progresii', 'Proprietățile funcțiilor',
    'Funcții raționale', 'Funcții iraționale', 'Funcții exponențiale', 'Funcții logaritmice', 'Funcții trigonometrice',
    'Numere și coduri', 'Litere și fișe', 'Zaruri și monede', 'Grupări și repartizări', 'Evenimente independente', 'Probabilitate geometrică',
    'Sume de coeficienți', 'Raportul coeficienților', 'Termeni și coeficienți', 'Termeni raționali/iraționali'
  ];
  const LEVELS = { u: 'ușor', s: 'standard', a: 'avansat', B: 'caiet cl. 12, nivel B', b11: 'caiet cl. 11, nivel B', c11: 'caiet cl. 11, nivel C', pa: 'caiet BAC cl. 12, nivel A', pb: 'caiet BAC cl. 12, nivel B', pc: 'caiet BAC cl. 12, nivel C' };

  // exercițiile de la poziția 7 (geometrie în spațiu) pot fi puse și la poziția 8
  const fits = (e, p) => e.item === p || (e.item === '7' && p === '8');

  /* ---------- state ---------- */
  function uid() { return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function blankTest(name) { return { id: uid(), name, slots: {} }; }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.tests) && s.tests.length) return clean(s);
    } catch (e) { /* ignore */ }
    const t = blankTest('Testul 1');
    return { tests: [t], active: t.id, item: '1', hideUsed: true, level: 'all', tab: 'col', showAns: false };
  }
  function clean(s) {
    const seen = new Set();
    s.tests.forEach(t => {
      const old = t.slots, slots = {};
      const get = p => {
        if (Array.isArray(old)) return old[+p];
        if (!old) return null;
        if (p === '10' && !old['10']) { const x = old['10a'] || old['10b'] || old['10c']; return x ? x.replace(/-10[abc]$/, '-10') : null; }
        return old[p];
      };
      POS.forEach(p => {
        const x = get(p);
        if (x && byId[x] && fits(byId[x], p) && !seen.has(x)) { slots[p] = x; seen.add(x); }
      });
      t.slots = slots;
    });
    s.tests = s.tests.slice(0, MAX_TESTS);
    if (!s.tests.find(t => t.id === s.active)) s.active = s.tests[0].id;
    s.item = POS.includes(String(s.item)) ? String(s.item) : '1';
    s.level = s.level || 'all';
    s.tab = s.tab || 'col';
    return s;
  }
  let S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
  const T = id => S.tests.find(t => t.id === id);
  const active = () => T(S.active) || S.tests[0];
  const filled = t => POS.filter(p => t.slots[p]).length;
  const posIn = (t, id) => POS.find(p => t.slots[p] === id);
  function usage() {
    const u = {};
    S.tests.forEach(t => POS.forEach(p => { const x = t.slots[p]; if (x) u[x] = t.id; }));
    return u;
  }
  function nextName() {
    let n = 0;
    S.tests.forEach(t => { const m = /^Testul (\d+)$/.exec(t.name); if (m) n = Math.max(n, +m[1]); });
    return 'Testul ' + (n + 1);
  }

  /* ---------- helpers ---------- */
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function math(el) {
    if (window.renderMathInElement) {
      renderMathInElement(el, {
        delimiters: [{ left: '\\(', right: '\\)', display: false }],
        throwOnError: false
      });
    }
  }
  let toastTimer;
  function toast(msg, actionLabel, action) {
    const el = $('#toast');
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (actionLabel ? '<button>' + esc(actionLabel) + '</button>' : '');
    el.classList.remove('hidden');
    if (actionLabel) el.querySelector('button').onclick = () => { el.classList.add('hidden'); action(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3500);
  }
  function sheet(title, options, extraHtml) {
    const sh = $('#sheet');
    sh.querySelector('.sheet-title').textContent = title;
    const body = sh.querySelector('.sheet-body');
    body.innerHTML = extraHtml || '';
    options.forEach(o => {
      const b = document.createElement('button');
      b.className = 'opt' + (o.accent ? ' acc' : '');
      b.innerHTML = o.html || (esc(o.label) + (o.sub ? '<small>' + esc(o.sub) + '</small>' : ''));
      if (o.disabled) b.disabled = true;
      b.onclick = () => { if (!o.keepOpen) closeSheet(); o.run(); };
      body.appendChild(b);
    });
    sh.classList.remove('hidden');
    $('#toast').classList.add('hidden');
    math(body);
  }
  function closeSheet() { $('#sheet').classList.add('hidden'); }
  $('#sheet .sheet-back').onclick = closeSheet;
  $('#sheet .sheet-cancel').onclick = closeSheet;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

  function exHtml(e, opts) {
    opts = opts || {};
    let h = '<div class="txt">' + e.text + '</div>';
    if (e.subs) h += '<ol class="subs">' + e.subs.map((s, i) => '<li><b>' + 'abc'[i] + ')</b> ' + s + '</li>').join('') + '</ol>';
    if (e.fig) h += '<img class="fig" src="' + e.fig + '" alt="Desen" loading="lazy">';
    if (opts.ans) h += ansHtml(e);
    return h;
  }
  function ansHtml(e) {
    if (e.subs) return '<div class="ans"><b>Răspuns:</b> ' + e.ans.map((a, i) => '<div>' + 'abc'[i] + ') ' + a + '</div>').join('') + '</div>';
    return '<div class="ans"><b>Răspuns:</b> ' + e.ans + '</div>';
  }
  const shortSrc = e => (e.srcLabel ? e.srcLabel : 'sursa: Testul ' + e.src);

  /* ---------- actions ---------- */
  function addToActive(id) {
    const t = active(), e = byId[id], it = fits(e, S.item) ? S.item : e.item;
    const prev = t.slots[it];
    t.slots[it] = id;
    save(); renderAll();
    const next = firstEmpty(t, it);
    const msg = prev ? 'Ex. ' + posLabel(it) + ' înlocuit în ' + t.name : 'Ex. ' + posLabel(it) + ' adăugat în ' + t.name;
    if (next) toast(msg, 'Ex. ' + posLabel(next) + ' →', () => goItem(next));
    else if (filled(t) === NPOS) toast(t.name + ' este complet (' + NPOS + '/' + NPOS + ')', 'Vezi testul', () => setTab('test'));
    else toast(msg);
  }
  function firstEmpty(t, after) {
    const i0 = POS.indexOf(after);
    for (let k = 1; k <= NPOS; k++) { const p = POS[(i0 + k) % NPOS]; if (!t.slots[p]) return p; }
    return null;
  }
  function removeFromTest(t, it) {
    const id = t.slots[it];
    delete t.slots[it]; save(); renderAll();
    toast('Ex. ' + posLabel(it) + ' scos din ' + t.name, 'Anulează', () => { if (!usage()[id] && !t.slots[it]) { t.slots[it] = id; save(); renderAll(); } });
  }
  // mută exercițiul `id` în testul `targetId`; dacă acolo e deja un exercițiu pe aceeași poziție, le schimbă între ele
  function moveTo(id, targetId, tp) {
    const from = T(usage()[id]), to = T(targetId);
    if (!from || !to || from === to) return;
    const fp = posIn(from, id), it = tp || fp;
    const other = to.slots[it];
    if (other && !fits(byId[other], fp)) { toast('Nu se poate schimba: exercițiul de pe poziția ' + posLabel(it) + ' nu se potrivește pe poziția ' + posLabel(fp)); return; }
    to.slots[it] = id;
    if (other) from.slots[fp] = other; else delete from.slots[fp];
    save(); renderAll();
    toast(other ? 'Schimbat: ex. ' + posLabel(it) + ' între ' + from.name + ' și ' + to.name : 'Ex. ' + posLabel(it) + ' mutat în ' + to.name);
  }
  function newTest() {
    if (S.tests.length >= MAX_TESTS) { toast('Ai atins limita de ' + MAX_TESTS + ' de teste'); return; }
    const t = blankTest(nextName());
    S.tests.push(t); S.active = t.id; S.item = '1'; S.tab = 'col';
    save(); renderAll();
    toast(t.name + ' creat — alege exercițiile din cele rămase');
  }
  function setActive(id, tab) { S.active = id; if (tab) S.tab = tab; save(); renderAll(); window.scrollTo(0, 0); }
  function setTab(tab) { S.tab = tab; save(); renderAll(); window.scrollTo(0, 0); }
  function goItem(it) { S.item = it; S.tab = 'col'; save(); renderAll(); window.scrollTo(0, 0); }

  function randomFill(t) {
    const u = usage(); let n = 0;
    POS.forEach(p => {
      if (t.slots[p]) return;
      let free = EX.filter(e => fits(e, p) && !u[e.id] && (S.level === 'all' || e.lvl === S.level));
      if (!free.length) free = EX.filter(e => fits(e, p) && !u[e.id]);
      if (!free.length) return;
      const pick = free[Math.floor(Math.random() * free.length)];
      t.slots[p] = pick.id; u[pick.id] = t.id; n++;
    });
    save(); renderAll();
    toast(n ? 'Am completat ' + n + ' poziții libere' : 'Nu mai sunt exerciții libere pentru pozițiile goale');
  }
  function renameTest(t) {
    sheet('Redenumește testul', [{ label: 'Salvează', accent: true, run: () => {
      const v = document.getElementById('renameInput').value.trim();
      if (v) { t.name = v.slice(0, 60); save(); renderAll(); }
    } }], '<input type="text" id="renameInput" value="' + esc(t.name) + '" maxlength="60">');
    setTimeout(() => { const i = document.getElementById('renameInput'); if (i) { i.focus(); i.select(); } }, 50);
  }
  function deleteTest(t) {
    sheet('Ștergi „' + t.name + '”?', [{ label: 'Da, șterge testul', sub: filled(t) + ' exerciții vor deveni din nou libere în colecție', run: () => {
      S.tests = S.tests.filter(x => x !== t);
      if (!S.tests.length) S.tests.push(blankTest('Testul 1'));
      if (S.active === t.id) S.active = S.tests[0].id;
      save(); renderAll(); toast('Test șters');
    } }]);
  }

  /* ---------- header ---------- */
  function renderHeader() {
    const t = active();
    $('#testPicker').innerHTML = '<span>' + esc(t.name) + '</span><small>' + filled(t) + '/' + NPOS + '</small>';
    $('#newTestBtn').disabled = S.tests.length >= MAX_TESTS;
    const pills = $('#pills'); pills.innerHTML = '';
    POS.forEach(p => {
      const b = document.createElement('button');
      b.className = 'pill' + (t.slots[p] ? ' on' : '') + (S.tab === 'col' && S.item === p ? ' cur' : '');
      b.textContent = posLabel(p);
      b.title = t.slots[p] ? 'Ex. ' + posLabel(p) + ' ales' : 'Ex. ' + posLabel(p) + ' liber';
      b.onclick = () => goItem(p);
      pills.appendChild(b);
    });
    document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
    ['col', 'test', 'all'].forEach(v => $('#view-' + v).classList.toggle('on', v === S.tab));
  }
  $('#testPicker').onclick = () => {
    sheet('Alege testul', S.tests.map(t => ({
      label: t.name + (t.id === S.active ? '  ✓' : ''), sub: filled(t) + '/' + NPOS + ' exerciții', accent: t.id === S.active,
      run: () => setActive(t.id)
    })).concat(S.tests.length < MAX_TESTS ? [{ label: '+ Creează un test nou', run: newTest }] : []));
  };
  $('#newTestBtn').onclick = newTest;
  document.querySelectorAll('.tabs button').forEach(b => (b.onclick = () => setTab(b.dataset.tab)));

  /* ---------- collection ---------- */
  const openAns = new Set();
  function renderCollection() {
    const v = $('#view-col'), t = active(), u = usage(), it = S.item;
    let h = '<div class="itemchips">';
    POS.forEach(p => { h += '<button class="chip' + (p === it ? ' on' : '') + '" data-item="' + p + '">Ex. ' + posLabel(p) + (t.slots[p] ? '<span class="ok">✓</span>' : '') + '</button>'; });
    h += '</div>';
    const all = EX.filter(e => fits(e, it));
    const freeCount = all.filter(e => !u[e.id]).length;
    h += '<div class="colhead"><div class="sec">' + esc(secOf(it).name.split('.')[0]) + '</div><h2>Exercițiul ' + posTitle(it) + '</h2></div>';
    h += '<div class="filters">';
    const lv = [['all', 'Toate'], ['u', 'Ușor'], ['s', 'Standard'], ['a', 'Avansat']];
    if (all.some(e => e.lvl === 'B')) lv.push(['B', 'Caiet cl. 12 (B)']);
    if (all.some(e => e.lvl === 'b11')) lv.push(['b11', 'Caiet cl. 11 (B)']);
    if (all.some(e => e.lvl === 'c11')) lv.push(['c11', 'Caiet cl. 11 (C)']);
    ['a', 'b', 'c'].forEach(x => { if (all.some(e => e.lvl === 'p' + x)) lv.push(['p' + x, 'Caiet BAC (' + x.toUpperCase() + ')']); });
    if (S.level !== 'all' && !all.some(e => e.lvl === S.level)) S.level = 'all';
    lv.forEach(([k, l]) => {
      h += '<button class="fchip' + (S.level === k ? ' on' : '') + '" data-level="' + k + '">' + l + '</button>';
    });
    h += '<label class="toggle"><input type="checkbox" id="hideUsed"' + (S.hideUsed ? ' checked' : '') + '> Doar cele rămase</label></div>';
    h += '<div class="hint">Libere: ' + freeCount + ' din ' + all.length + ' · Atinge un exercițiu ca să-l pui în <b>' + esc(t.name) + '</b>.</div>';

    const cur = t.slots[it];
    if (cur) h += '<div class="chosen">În ' + esc(t.name) + ' ai ales: <b>' + esc(byId[cur].topic) + '</b> · ' + shortSrc(byId[cur]) + '. Atinge alt exercițiu ca să-l înlocuiești.</div>';

    const shown = all.filter(e => (S.level === 'all' || e.lvl === S.level) && (!S.hideUsed || !u[e.id] || u[e.id] === t.id));
    if (!shown.length) h += '<div class="empty">Nu a mai rămas niciun exercițiu cu filtrul ales.<br>Debifează „Doar cele rămase” ca să vezi și exercițiile folosite în alte teste.</div>';
    const groups = {};
    shown.forEach(e => (groups[e.topic] = groups[e.topic] || []).push(e));
    Object.keys(groups).sort((a, b) => TOPIC_ORDER.indexOf(a) - TOPIC_ORDER.indexOf(b)).forEach(tp => {
      h += '<details class="topic" open><summary><span>' + esc(tp) + '</span><span class="cnt">' + groups[tp].length + '</span></summary>';
      groups[tp].sort((a, b) => !!a.srcLabel - !!b.srcLabel || (a.srcLabel ? (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) : a.src - b.src)).forEach(e => {
        const where = u[e.id];
        const cls = where === t.id ? ' inactive' : where ? ' other' : '';
        const lv = e.lvl;
        let status = '';
        if (where === t.id) status = '<span class="status in">✓ În testul curent</span>';
        else if (where) status = '<span class="status oth">În ' + esc(T(where).name) + '</span>';
        h += '<div class="card' + cls + '" data-id="' + e.id + '">' + exHtml(e, { ans: openAns.has(e.id) }) +
          '<div class="meta"><span class="lvl ' + lv + '"><i></i>' + LEVELS[lv] + '</span><span>' + shortSrc(e) + '</span>' +
          '<button class="ansbtn" data-ans="' + e.id + '">' + (openAns.has(e.id) ? 'Ascunde răspunsul' : 'Răspuns') + '</button>' + status + '</div></div>';
      });
      h += '</details>';
    });
    v.innerHTML = h;
    v.querySelectorAll('.chip').forEach(b => (b.onclick = () => goItem(b.dataset.item)));
    v.querySelectorAll('.fchip').forEach(b => (b.onclick = () => { S.level = b.dataset.level; save(); renderCollection(); }));
    v.querySelector('#hideUsed').onchange = ev => { S.hideUsed = ev.target.checked; save(); renderCollection(); };
    v.querySelectorAll('.ansbtn').forEach(b => (b.onclick = ev => {
      ev.stopPropagation(); const id = b.dataset.ans;
      openAns.has(id) ? openAns.delete(id) : openAns.add(id); renderCollection();
    }));
    v.querySelectorAll('.card').forEach(c => (c.onclick = () => cardClick(c.dataset.id)));
    math(v);
  }
  function cardClick(id) {
    const t = active(), u = usage(), where = u[id], e0 = byId[id];
    if (!where) return addToActive(id);
    const it = where === t.id ? posIn(t, id) : (fits(e0, S.item) ? S.item : e0.item);
    if (where === t.id) {
      return sheet('Ex. ' + posLabel(it) + ' din ' + t.name, [
        { label: 'Scoate-l din test', sub: 'Poziția ' + posLabel(it) + ' rămâne liberă', run: () => removeFromTest(t, it) },
        { label: 'Mută-l / schimbă-l cu alt test', run: () => moveSheet(id) }
      ]);
    }
    const other = T(where), fp = posIn(other, id), occ = t.slots[it];
    if (occ && !fits(byId[occ], fp)) {
      return sheet('Exercițiul e deja în ' + other.name, [
        { label: 'Nu se poate schimba', sub: 'Pe poziția ' + posLabel(it) + ' din ' + t.name + ' e un exercițiu care nu se potrivește pe poziția ' + posLabel(fp) + ' din ' + other.name + '. Scoate-l mai întâi.', disabled: true, run: () => {} },
        { label: 'Deschide ' + other.name, run: () => setActive(other.id, 'test') }
      ]);
    }
    sheet('Exercițiul e deja în ' + other.name, [
      { label: t.slots[it] ? 'Schimbă-l cu exercițiul ' + posLabel(it) + ' din ' + t.name : 'Mută-l în ' + t.name, accent: true,
        sub: t.slots[it] ? 'Exercițiul tău actual de pe poziția ' + posLabel(it) + ' trece în ' + other.name : other.name + ' rămâne cu poziția ' + posLabel(it) + ' liberă',
        run: () => moveTo(id, t.id, it) },
      { label: 'Deschide ' + other.name, run: () => setActive(other.id, 'test') }
    ]);
  }
  function moveSheet(id) {
    const from = T(usage()[id]), it = posIn(from, id);
    const opts = S.tests.filter(x => x !== from).map(x => {
      const o = x.slots[it];
      return { label: x.name, sub: o ? 'Schimbă cu ex. ' + posLabel(it) + ' de acolo (' + byId[o].topic + ', ' + shortSrc(byId[o]) + ')' : 'Poziția ' + posLabel(it) + ' e liberă — se mută', run: () => moveTo(id, x.id) };
    });
    if (!opts.length) opts.push({ label: 'Creează întâi un alt test', disabled: true, run: () => {} });
    sheet('Mută ex. ' + posLabel(it) + ' din ' + from.name + ' în…', opts);
  }

  /* ---------- current test ---------- */
  function renderTest() {
    const v = $('#view-test'), t = active(), n = filled(t);
    let h = '<div class="testhead"><div><h2>' + esc(t.name) + '</h2><div class="hint">' + n + ' din ' + NPOS + ' exerciții alese</div></div>' +
      '<div class="row"><button class="btn accent small" id="pdfBtn"' + (n ? '' : ' disabled') + '>Descarcă PDF</button><button class="btn small" id="printBtn"' + (n ? '' : ' disabled') + '>Printează</button></div></div>';
    h += '<div class="progress"><div style="width:' + (n / NPOS * 100) + '%"></div></div>';
    h += '<div class="row"><button class="btn small" id="fillBtn"' + (n === NPOS ? ' disabled' : '') + '>Completează aleator ce lipsește</button>' +
      '<button class="btn small" id="renBtn">Redenumește</button>' +
      '<label class="toggle" style="margin-left:0"><input type="checkbox" id="ansT"' + (S.showAns ? ' checked' : '') + '> Arată răspunsurile</label>' +
      '<button class="btn small danger" id="delBtn" style="margin-left:auto">Șterge testul</button></div>';
    SECTIONS.forEach(sec => {
      h += '<div class="sechead">' + esc(sec.name) + '</div>';
      sec.pos.forEach(i => {
        const id = t.slots[i], L = posLabel(i);
        if (!id) {
          h += '<div class="slot emptyslot"><div class="num">' + L + '</div><div class="body"><span>Niciun exercițiu ales</span><button class="btn small accent" data-pick="' + i + '">Alege ex. ' + L + '</button></div></div>';
        } else {
          const e = byId[id];
          h += '<div class="slot"><div class="num">' + L + '</div><div class="body">' + exHtml(e, { ans: S.showAns }) +
            '<div class="meta"><span>' + esc(e.topic) + '</span><span>' + shortSrc(e) + '</span></div>' +
            '<div class="acts"><button class="btn" data-pick="' + i + '">Alege altul</button><button class="btn" data-move="' + id + '">⇄ Alt test</button><button class="btn danger" data-rm="' + i + '">Scoate</button></div></div></div>';
        }
      });
    });
    v.innerHTML = h;
    v.querySelector('#printBtn').onclick = () => printTests([t]);
    v.querySelector('#pdfBtn').onclick = () => downloadPDF([t]);
    v.querySelector('#fillBtn').onclick = () => randomFill(t);
    v.querySelector('#renBtn').onclick = () => renameTest(t);
    v.querySelector('#delBtn').onclick = () => deleteTest(t);
    v.querySelector('#ansT').onchange = ev => { S.showAns = ev.target.checked; save(); renderTest(); };
    v.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => goItem(b.dataset.pick)));
    v.querySelectorAll('[data-move]').forEach(b => (b.onclick = () => moveSheet(b.dataset.move)));
    v.querySelectorAll('[data-rm]').forEach(b => (b.onclick = () => removeFromTest(t, b.dataset.rm)));
    math(v);
  }

  /* ---------- all tests ---------- */
  function renderAllTests() {
    const v = $('#view-all'), u = usage();
    const used = Object.keys(u).length, complete = S.tests.filter(t => filled(t) === NPOS).length;
    let h = '<div class="testhead"><div><h2>Toate testele</h2><div class="hint">' + S.tests.length + ' din ' + MAX_TESTS + ' teste</div></div>' +
      '<button class="btn accent small" id="newT2"' + (S.tests.length >= MAX_TESTS ? ' disabled' : '') + '>+ Test nou</button></div>';
    h += '<div class="grid">';
    S.tests.forEach(t => {
      h += '<button class="tcard' + (t.id === S.active ? ' cur' : '') + '" data-t="' + t.id + '"><h3>' + esc(t.name) + '</h3><small>' + filled(t) + '/' + NPOS + (filled(t) === NPOS ? ' · complet' : '') + '</small><div class="mini">';
      POS.forEach(p => { h += '<span' + (t.slots[p] ? ' class="on"' : '') + '></span>'; });
      h += '</div></button>';
    });
    h += '</div>';
    h += '<div class="stats">Exerciții folosite: <b>' + used + '</b> din ' + EX.length + ' · Teste complete: <b>' + complete + '</b><br>';
    const left = POS.map(p => posLabel(p) + ': ' + EX.filter(e => fits(e, p) && !u[e.id]).length);
    h += 'Rămase pe poziții — ' + left.join(' · ') + '</div>';
    h += '<div class="block"><h3>PDF și printare</h3><div class="row"><button class="btn accent small" id="pdfMany">Descarcă mai multe teste în PDF</button>' +
      '<button class="btn small" id="printAll"' + (complete ? '' : ' disabled') + '>Printează testele complete</button></div>' +
      '<label class="toggle" style="margin:8px 0 0"><input type="checkbox" id="ansAll"' + (S.showAns ? ' checked' : '') + '> cu pagina de răspunsuri după fiecare test</label></div>';
    h += '<div class="block"><h3>Copie de siguranță</h3><div class="row"><button class="btn small" id="expBtn">Descarcă backup</button><button class="btn small" id="impBtn">Încarcă backup</button><button class="btn small danger" id="resetBtn">Șterge tot</button></div>' +
      '<p class="hint">Testele se salvează automat în acest browser. Ca să le ai pe alt telefon sau calculator, descarcă backup-ul aici și încarcă-l acolo.</p></div>';
    v.innerHTML = h;
    v.querySelector('#newT2').onclick = newTest;
    v.querySelectorAll('.tcard').forEach(b => (b.onclick = () => setActive(b.dataset.t, 'test')));
    v.querySelector('#printAll').onclick = () => printTests(S.tests.filter(t => filled(t) === NPOS));
    v.querySelector('#pdfMany').onclick = pickTestsSheet;
    v.querySelector('#ansAll').onchange = ev => { S.showAns = ev.target.checked; save(); };
    v.querySelector('#expBtn').onclick = exportBackup;
    v.querySelector('#impBtn').onclick = () => $('#importFile').click();
    v.querySelector('#resetBtn').onclick = () => sheet('Ștergi toate testele?', [{ label: 'Da, șterge tot', sub: 'Toate cele ' + S.tests.length + ' teste dispar, iar exercițiile redevin libere', run: () => {
      const t = blankTest('Testul 1'); S.tests = [t]; S.active = t.id; S.item = '1'; save(); renderAll(); toast('Totul a fost șters');
    } }]);
  }
  function exportBackup() {
    const data = { app: 'academic-hub-test-builder', version: 2, date: new Date().toISOString(), tests: S.tests.map(t => ({ name: t.name, slots: t.slots })) };
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'teste-academic-hub-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  $('#importFile').onchange = ev => {
    const f = ev.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!Array.isArray(d.tests) || !d.tests.length) throw new Error();
        const s = clean({ tests: d.tests.map(t => ({ id: uid(), name: String(t.name || 'Test').slice(0, 60), slots: t.slots })), active: null, item: '1', hideUsed: S.hideUsed, level: S.level, tab: 'all', showAns: S.showAns });
        sheet('Încarci ' + s.tests.length + ' teste din backup?', [{ label: 'Da, înlocuiește testele actuale', run: () => { S = s; save(); renderAll(); toast('Backup încărcat'); } }]);
      } catch (e) { toast('Fișierul nu este un backup valid'); }
      ev.target.value = '';
    };
    r.readAsText(f);
  };

  /* ---------- pagini A4 (ca în carte) + PDF ---------- */
  const PTS = { '1': 5, '2': 5, '6': 5, '9': 5 };
  const pointsOf = p => PTS[p] || 8;
  const PAGE_H = 842, TABLE_TOP = 66, TABLE_BOT = 786, HEAD_H = 30;

  function scoreCol(n) {
    let h = '<div>L</div>';
    for (let i = 0; i <= n; i++) h += '<div>' + i + '</div>';
    return h;
  }
  function buildRows(t) {
    const rows = [];
    SECTIONS.forEach(sec => {
      const present = sec.pos.filter(p => t.slots[p]);
      if (!present.length) return;
      rows.push({ type: 'sec', html: esc(sec.name.toUpperCase()) });
      present.forEach(p => {
        const e = byId[t.slots[p]];
        if (e.subs) {
          e.subs.forEach((sub, k) => {
            const body = (k === 0 ? e.text + '<br>' : '') + 'abc'[k] + ') ' + sub;
            rows.push({ type: 'item', num: k === 0 ? p + '.' : '', pts: 8, min: 255,
              html: '<div class="q">' + body + '</div><div class="rz">Rezolvare:</div><div class="sp"></div><div class="rs"><i>Răspuns:</i> <span class="ln"></span>.</div>' });
          });
          return;
        }
        let h = '<div class="q">' + e.text + '</div>';
        if (e.fig) h += '<img class="qf" src="' + e.fig + '" alt="">';
        h += '<div class="rz">Rezolvare:</div><div class="sp"></div>';
        h += '<div class="rs"><i>Răspuns:</i> <span class="ln"></span>.</div>';
        rows.push({ type: 'item', num: p + '.', html: h, pts: pointsOf(p), min: pointsOf(p) === 5 ? 150 : 255 });
      });
    });
    return rows;
  }
  function rowHtml(r, h) {
    const st = h ? ' style="height:' + h.toFixed(1) + 'pt"' : '';
    if (r.type === 'sec') return '<div class="tr sec"' + st + '>' + r.html + '</div>';
    return '<div class="tr"' + st + '><div class="c nr">' + r.num + '</div><div class="c it">' + r.html +
      '</div><div class="c pt">' + scoreCol(r.pts) + '</div><div class="c pt">' + scoreCol(r.pts) + '</div></div>';
  }
  function titleHtml(t) {
    const m = /^Testul\s+(\d+)$/.exec(t.name);
    return '<div class="ttl"><span class="a">' + (m ? 'Testul' : esc(t.name)) + '</span>' + (m ? '<span class="b">' + m[1] + '</span>' : '') + '</div>';
  }
  const PT = 96 / 72; // px per pt
  async function waitImgs(el) {
    const imgs = [...el.querySelectorAll('img')];
    await Promise.all(imgs.map(im => im.complete && im.naturalWidth ? 1 : new Promise(r => { im.onload = im.onerror = r; })));
  }
  // întoarce lista de elemente .pg (pagini A4) pentru testele date
  async function buildPages(list, host) {
    host.innerHTML = '';
    let pageNo = 0;
    const pages = [];
    const newPage = () => { const pg = document.createElement('div'); pg.className = 'pg'; host.appendChild(pg); pages.push(pg); pageNo++; return pg; };
    // container de măsurare
    const meas = document.createElement('div'); meas.className = 'pg meas'; host.appendChild(meas);
    for (const t of list) {
      const rows = buildRows(t);
      meas.innerHTML = '<div class="tb">' + rows.map(r => rowHtml(r)).join('') + '</div>';
      math(meas); await waitImgs(meas);
      const els = [...meas.querySelectorAll('.tr')];
      rows.forEach((r, i) => { const nat = els[i].getBoundingClientRect().height / PT; r.h = r.type === 'sec' ? nat : Math.max(nat + 40, r.min); });
      // împărțire pe pagini
      const groups = []; let cur = [], avail = TABLE_BOT - TABLE_TOP - HEAD_H, used = 0;
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        let need = r.h;
        if (r.type === 'sec' && rows[i + 1]) need += rows[i + 1].h; // titlul secțiunii rămâne cu primul item
        if (cur.length && used + need > avail) { groups.push({ rows: cur, avail }); cur = []; used = 0; avail = TABLE_BOT - TABLE_TOP; }
        cur.push(r); used += r.h;
      }
      if (cur.length) groups.push({ rows: cur, avail });
      groups.forEach((g, gi) => {
        const items = g.rows.filter(r => r.type === 'item');
        const sum = g.rows.reduce((a, r) => a + r.h, 0);
        const extra = Math.max(0, g.avail - sum);
        const wsum = items.reduce((a, r) => a + r.h, 0) || 1;
        const pg = newPage();
        let h = gi === 0 ? titleHtml(t) : '';
        h += '<div class="tb">';
        if (gi === 0) h += '<div class="tr hd" style="height:' + HEAD_H + 'pt"><div class="c nr">Nr.</div><div class="c it">Item</div><div class="c pth">Punctaj</div></div>';
        h += g.rows.map(r => rowHtml(r, r.type === 'item' ? r.h + extra * r.h / wsum : r.h)).join('');
        h += '</div><div class="pn">' + pageNo + '</div>';
        pg.innerHTML = h;
      });
      if (S.showAns) {
        const pg = newPage();
        let h = '<div class="ansp"><h2>Răspunsuri — ' + esc(t.name) + '</h2><ol>';
        POS.forEach(p => {
          const id = t.slots[p]; if (!id) return;
          const e = byId[id];
          if (e.subs) e.ans.forEach((a, k) => { h += '<li><b>' + p + '. ' + 'abc'[k] + ')</b> ' + a + '</li>'; });
          else h += '<li><b>' + p + '.</b> ' + e.ans + '</li>';
        });
        h += '</ol></div><div class="pn">' + pageNo + '</div>';
        pg.innerHTML = h;
      }
    }
    meas.remove();
    pages.forEach(pg => math(pg));
    await waitImgs(host);
    return pages;
  }

  function loadScript(src) {
    return new Promise((res, rej) => {
      if (document.querySelector('script[src="' + src + '"]')) return res();
      const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src));
      document.head.appendChild(s);
    });
  }
  function busy(msg) {
    let el = $('#busy');
    if (!el) { el = document.createElement('div'); el.id = 'busy'; el.className = 'busy'; document.body.appendChild(el); }
    if (msg === null) { el.remove(); return; }
    el.innerHTML = '<div class="busybox"><div class="spin"></div><div>' + esc(msg) + '</div></div>';
  }
  async function downloadPDF(list) {
    list = list.filter(t => filled(t) > 0);
    if (!list.length) { toast('Testul nu are încă exerciții'); return; }
    try {
      busy('Se pregătește PDF-ul…');
      await Promise.all([
        loadScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'),
        loadScript('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js')
      ]);
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const host = $('#pdfwork');
      const pages = await buildPages(list, host);
      const pdf = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4', compress: true });
      for (let i = 0; i < pages.length; i++) {
        busy('Se generează pagina ' + (i + 1) + ' din ' + pages.length + '…');
        const canvas = await window.html2canvas(pages[i], { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false });
        if (i) pdf.addPage();
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 595.28, 841.89);
      }
      host.innerHTML = '';
      const name = list.length === 1 ? list[0].name.replace(/[^\wăâîșțĂÂÎȘȚ -]+/g, '').trim().replace(/\s+/g, '-') : 'Teste-Academic-Hub';
      pdf.save((name || 'Test') + '.pdf');
      busy(null);
      toast('PDF descărcat (' + pages.length + ' pagini)');
    } catch (err) {
      busy(null);
      toast('Nu s-a putut genera PDF-ul. Verifică conexiunea și încearcă din nou.');
      console.error(err);
    }
  }
  async function printTests(list) {
    list = list.filter(t => filled(t) > 0);
    if (!list.length) return;
    busy('Se pregătește printarea…');
    await buildPages(list, $('#print'));
    busy(null);
    setTimeout(() => window.print(), 200);
  }
  function pickTestsSheet() {
    const sel = new Set(S.tests.filter(t => filled(t) === NPOS).map(t => t.id));
    const render = () => {
      const opts = S.tests.map(t => ({
        html: '<span class="chk">' + (sel.has(t.id) ? '☑' : '☐') + '</span> ' + esc(t.name) + '<small>' + filled(t) + '/' + NPOS + ' exerciții</small>',
        keepOpen: true, disabled: !filled(t),
        run: () => { sel.has(t.id) ? sel.delete(t.id) : sel.add(t.id); render(); }
      }));
      opts.push({ label: 'Descarcă PDF (' + sel.size + (sel.size === 1 ? ' test' : ' teste') + ')', accent: true, disabled: !sel.size, run: () => downloadPDF(S.tests.filter(t => sel.has(t.id))) });
      opts.push({ label: 'Printează selecția', disabled: !sel.size, run: () => printTests(S.tests.filter(t => sel.has(t.id))) });
      sheet('Alege testele pentru PDF', opts, '<label class="toggle" style="margin:0 0 10px"><input type="checkbox" id="ansPdf"' + (S.showAns ? ' checked' : '') + '> cu pagina de răspunsuri după fiecare test</label>');
      const a = document.getElementById('ansPdf'); if (a) a.onchange = ev => { S.showAns = ev.target.checked; save(); };
    };
    render();
  }

  /* ---------- render ---------- */
  function renderAll() {
    renderHeader();
    if (S.tab === 'col') renderCollection();
    else if (S.tab === 'test') renderTest();
    else renderAllTests();
  }
  if (document.readyState === 'complete') renderAll();
  else window.addEventListener('load', renderAll);
})();
