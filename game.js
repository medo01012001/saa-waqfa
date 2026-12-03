(() => {
  const S = window.STORY, C = window.CLUES, $ = id => document.getElementById(id);
  const KEY = 'saa-waqfa-1';
  const blank = () => ({ cur: 'start', f: {}, trust: {}, path: [], clues: [] });
  let db = { run: null, found: {}, edges: {}, snaps: {}, done: {}, ends: {}, allClues: {}, set: { snd: true, timer: true, size: 3 } };
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) db = { ...db, ...o, set: { ...db.set, ...o.set } }; } catch (e) {}
  if (typeof db.done !== 'object' || !db.done) db.done = db.done ? { 1: 1 } : {};
  if (db.run && !S[db.run.cur]) db.run = null;
  const CH = window.CHS, ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع'];
  const view = () => window.VIEW(run, Object.keys(db.ends).length);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
  const copy = o => JSON.parse(JSON.stringify(o));
  let run = db.run || blank(), gen = 0, artKey = '', flush = null, tRaf = 0, paused = false;

  /* الرسم والمطر */
  function art(k) {
    if (k === artKey) return; artKey = k;
    const a = $('art'); [...a.children].forEach(x => { x.classList.add('out'); setTimeout(() => x.remove(), 1200); });
    a.insertAdjacentHTML('beforeend', window.ART(k));
  }
  const OUT = ['alley', 'cemetery', 'roof', 'marseille', 'court', 'tannery'], cv = $('rain'), g = cv.getContext('2d');
  let drops = [], wet = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size() { cv.width = cv.offsetWidth; cv.height = cv.offsetHeight; drops = Array.from({ length: cv.width * cv.height / 4200 | 0 }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, s: .5 + Math.random() })); }
  function rain() {
    requestAnimationFrame(rain);
    const want = OUT.includes(artKey) && S[run.cur].amb !== 'none' ? 1 : 0; wet += (want - wet) * .02;
    if (wet < .01) { if (cv.dataset.on) { g.clearRect(0, 0, cv.width, cv.height); cv.dataset.on = ''; } return; }
    cv.dataset.on = 1; g.clearRect(0, 0, cv.width, cv.height); g.strokeStyle = `rgba(190,208,255,${.26 * wet})`; g.beginPath();
    for (const d of drops) { d.y += 11 * d.s; d.x -= 1.3 * d.s; if (d.y > cv.height) { d.y = -20; d.x = Math.random() * (cv.width + 60); } g.moveTo(d.x, d.y); g.lineTo(d.x - 2 * d.s, d.y + 17 * d.s); }
    g.stroke();
  }
  addEventListener('resize', size);

  /* التنقل */
  function home() {
    keep(); stopTimer(); gen++; SND.hush(); document.body.classList.add('at-home'); $('home').hidden = false; $('read').hidden = true;
    $('bContinue').hidden = !db.run || !db.run.path.length; $('bTreeHome').hidden = !Object.keys(db.found).length;
    if (db.run) $('bContinue').textContent = `أكمل القراءة: الفصل ${ORD[S[db.run.cur].ch]}، ${S[db.run.cur].title}`;
    $('bNew').textContent = db.run && db.run.path.length ? 'ابدأ من جديد' : 'ابدأ الحكاية';
    art('clock440'); SND.amb('tick'); size();
  }
  function reading() { document.body.classList.remove('at-home'); $('home').hidden = true; $('read').hidden = false; size(); }

  // دخول مشهد جديد: تُطبق آثاره مرة واحدة ثم يُحفظ
  function enter(id, c) {
    const from = run.path.length ? run.cur : null, s = S[id];
    if (c) { Object.assign(run.f, c.set); bump(c.add); if (c.mem) whisper(c.mem); }
    run.cur = id; run.n = 0; run.at = null; Object.assign(run.f, s.set); bump(s.add); run.path.push(id);
    if (from) db.edges[from + '>' + id] = 1;
    db.found[id] = 1;
    for (const k of [s.clue, ...(s.also || [])]) if (k && !run.clues.includes(k)) { run.clues.push(k); db.allClues[k] = 1; $('bNotes').classList.add('new'); }
    if (s.end) db.done[s.ch] = 1; if (s.fin) db.ends[id] = 1;
    db.snaps[id] = copy(run); db.run = run; save(); render();
  }
  function bump(a) { for (const k in a || {}) run.trust[k] = (run.trust[k] || 0) + a[k]; }
  let memT; function whisper(t) { const m = $('mem'); m.textContent = t; clearTimeout(memT); setTimeout(() => m.classList.add('on'), 700); memT = setTimeout(() => m.classList.remove('on'), 4200); }

  /* العرض */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // مكان القراءة: رقم الفقرة الظاهرة في أعلى الشاشة وكم مرّ منها
  const topLine = () => $('read').getBoundingClientRect().top + (matchMedia('(min-width: 900px) and (min-aspect-ratio: 1/1)').matches ? 80 : 60);
  function where() {
    if ($('read').scrollTop < 4) return null;
    const y = topLine(), ps = [...$('text').children], i = ps.findIndex(p => p.getBoundingClientRect().bottom > y);
    if (i < 0) return { i: ps.length - 1, o: 1 };
    const b = ps[i].getBoundingClientRect(); return { i, o: (y - b.top) / b.height };
  }
  function goTo(a) { const p = a && $('text').children[a.i]; if (!p) return; const b = p.getBoundingClientRect(); $('read').scrollTop += b.top + a.o * b.height - topLine(); }
  let moving = false, keepT;
  function keep() { if ($('read').hidden || moving || !run.path.length) return; run.at = where(); save(); }
  $('read').addEventListener('scroll', () => { clearTimeout(keepT); keepT = setTimeout(keep, 250); });
  addEventListener('pagehide', keep);
  document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });

  function para(x, hit) {
    const p = document.createElement('p'), m = x.match(/^([^:]{2,18}):: ([^]*)$/);
    if (m) { const last = $('text').lastElementChild; p.dataset.by = m[1]; if (!last || last.dataset.by !== m[1]) { const b = document.createElement('b'); b.textContent = m[1]; p.append(b); } p.append(m[2]); } else p.textContent = x;
    p.className = (hit ? 'hit ' : '') + (m ? 'say who' + (m[1] === 'يونس' ? ' me' : '') : x.startsWith('— ') ? 'say' : ''); return p;
  }

  async function render(resume) {
    const my = ++gen, s = S[run.cur], box = $('text'); stopTimer(); SND.hush();
    reading(); art(s.art); SND.amb(s.amb || 'none'); if (s.buzz) { SND.buzz(); if (navigator.vibrate) navigator.vibrate([500, 900, 500, 900, 500]); }
    box.textContent = ''; $('choices').textContent = ''; $('more').hidden = true; $('title').textContent = s.title; $('chap').textContent = s.r === 0 ? `الفصل ${ORD[s.ch]}: ${CH[s.ch].title}` : '';
    const rc = s.r === 0 && s.ch > 1 && window.RECAP[s.ch - 1]; $('recap').hidden = !rc; $('recap').innerHTML = rc ? `<h3>ما نعرفه حتى الآن</h3><ul>${rc[0].map(x => `<li>${x}</li>`).join('')}</ul>` : '';
    $('read').scrollTop = 0; $('title').focus({ preventScroll: true });
    let quick = false, i = 0; flush = () => { quick = true; };
    const V = view(), list = s.text.filter(t => typeof t === 'string' || t.if(V)), done = resume ? run.n || 0 : 0, at = run.at;
    moving = !!done;
    const back = () => { if (moving) { goTo(at); setTimeout(() => { moving = false; }, 60); } };
    if (done && document.fonts) { await Promise.race([document.fonts.ready, wait(1500)]); if (my !== gen) return; }
    for (const t of list) {
      let x = typeof t === 'object' ? t.t : t; const hit = x.startsWith('| '); if (hit) x = x.slice(2);
      if (i < done) {
        const p = para(x, hit); p.classList.add('old'); $('text').append(p);
        if (++i === done && i < list.length) back();
        continue;
      }
      if (hit) {
        $('more').hidden = false;
        await new Promise(r => { flush = r; }); if (my !== gen) return;
        $('more').hidden = true; quick = false; flush = () => { quick = true; }; SND.hit();
      }
      const p = para(x, hit); box.append(p);
      run.n = ++i; save();
      if (hit) reveal(p);
      for (let w = hit ? 500 : 260; w > 0 && !quick; w -= 60) { await wait(60); if (my !== gen) return; }
    }
    flush = null; s.end ? ending() : choices(s); if (done >= list.length) back();
  }
  function reveal(el) { const r = $('read'), b = el.getBoundingClientRect(), o = innerHeight - b.bottom - 40; if (o < 0) r.scrollBy({ top: -o, behavior: calm ? 'auto' : 'smooth' }); }
  function choices(s) {
    const box = $('choices'), V = view();
    s.choices.filter(c => !c.if || c.if(V)).forEach((c, i) => {
      const b = document.createElement('button'); b.textContent = c.t; b.style.animationDelay = i * .12 + 's';
      if (c.to && s.choices.length > 1 && db.edges[run.cur + '>' + c.to]) { const m = document.createElement('small'); m.textContent = 'سلكته من قبل'; b.append(m); }
      b.onclick = () => {
        if (c.dead) { b.className = 'dead'; b.disabled = true; const p = document.createElement('p'); p.className = 'no'; p.textContent = c.dead; $('text').append(p); SND.hit(); return; }
        box.querySelectorAll('button').forEach(x => x.onclick = null); stopTimer(); enter(c.to, c);
      };
      box.append(b);
    });
    if (s.timer && db.set.timer) { startTimer(s); reveal(box); }
  }
  function startTimer(s) {
    const bar = $('timer').firstElementChild; $('timer').hidden = false; let left = s.timer * 1000, last = performance.now();
    (function f(now) {
      const d = Math.min(100, now - last); last = now; if (!paused) left -= d;
      bar.style.transform = `scaleX(${Math.max(0, left / s.timer / 1000)})`;
      if (left <= 0) { stopTimer(); whisper('السكوت أيضاً اختيار'); enter(s.timeout); return; }
      tRaf = requestAnimationFrame(f);
    })(last);
  }
  function stopTimer() { cancelAnimationFrame(tRaf); $('timer').hidden = true; }

  function ending() {
    const s = S[run.cur], c = CH[s.ch], d = document.createElement('div'), f = run.f; d.className = 'sum';
    const li = Object.keys(c.did).map(k => c.did[k][f[k]]).filter(Boolean);
    const seen = c.ids.filter(id => db.found[id]).length, got = c.clues.filter(k => run.clues.includes(k)).length;
    const ends = Object.keys(window.ENDS), n = ends.filter(k => db.ends[k]).length;
    d.innerHTML = (s.fin
      ? `<h3>النهاية: ${s.title}</h3><p class="cnt">رأيت ${n} من ${ends.length} نهايات.</p><ul>${ends.map(k => `<li${db.ends[k] ? '' : ' class="dim"'}>${db.ends[k] ? window.ENDS[k] : '؟'}</li>`).join('')}</ul>${db.ends.e_secret ? '' : `<p>${n >= 2 ? 'عند الأبواب الأخيرة ظهر باب لم يكن هناك من قبل.' : 'هناك باب أخير لا يظهر إلا لمن رأى أكثر من نهاية.'}</p>`}`
      : `<h3>نهاية الفصل ${ORD[s.ch]}</h3><h3>ما فعلته</h3>`) +
      `${s.fin ? '<h3>ما فعلته</h3><ul>' + CH.flatMap(x => x ? Object.keys(x.did).map(k => x.did[k][f[k]]).filter(Boolean) : []).map(x => `<li>${x}</li>`).join('') + '</ul>' : `<ul>${li.map(x => `<li>${x}</li>`).join('')}</ul><p class="cnt">أدلة هذا الفصل: ${got} من ${c.clues.length}. مشاهده التي رأيتها: ${seen} من ${c.ids.length}.</p><h3>ما نعرفه حتى الآن</h3><ul>${window.RECAP[s.ch][0].map(x => `<li>${x}</li>`).join('')}</ul><p class="ask">${window.RECAP[s.ch][1]}</p>`}`;
    $('text').append(d);
    const acts = [];
    if (s.next) acts.push([`الفصل ${ORD[s.ch + 1]}: ${CH[s.ch + 1].title}`, () => enter(s.next)]);
    if (s.fin && db.snaps.dec7) acts.push(['ارجع إلى الأبواب الأخيرة', () => back7()]);
    acts.push(['ارجع إلى لحظة واختر غيرها', () => tree()], ['افتح الدفتر', notes], ['الرئيسية', home]);
    acts.forEach(([t, fn]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = fn; $('choices').append(b); });
  }
  function back7() { run = copy(db.snaps.dec7); db.run = run; save(); render(); }

  /* النوافذ */
  const dlg = $('dlg');
  function open(t, html) { $('dTitle').textContent = t; $('dBody').innerHTML = html; paused = true; if (!dlg.open) dlg.showModal(); $('dBody').scrollTop = 0; }
  dlg.addEventListener('close', () => { paused = false; });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('dClose').onclick = () => dlg.close();
  function notes() {
    $('bNotes').classList.remove('new');
    const all = CH.filter(c => c && c.clues.some(k => run.clues.includes(k))).reverse();
    const ppl = [...new Map(window.PEOPLE.filter(p => run.path.includes(p[2])).map(p => [p[0], p])).values()];
    const who = ppl.length ? `<h4>الشخصيات</h4><dl>${ppl.map(p => `<dt>${p[0]}</dt><dd>${p[1]}</dd>`).join('')}</dl>` : '';
    open('الدفتر', who + (all.length ? all.map(c => { const k = c.clues.filter(x => run.clues.includes(x)); return `<h4>الفصل ${ORD[c.n]}: ${c.title}</h4><dl>${k.map(x => `<dt>${C[x][0]}</dt><dd>${C[x][1]}</dd>`).join('')}</dl><p class="dim">${k.length} من ${c.clues.length}</p>`; }).join('') : '<p class="dim">لا توجد أدلة بعد.</p>'));
  }
  function settings() {
    const s = db.set;
    open('الإعدادات', `<div class="row"><span>الصوت</span><button data-k="snd">${s.snd ? 'مشغّل' : 'مطفأ'}</button></div><div class="row"><span>وقت محدود في لحظات الخطر</span><button data-k="timer">${s.timer ? 'مشغّل' : 'مطفأ'}</button></div>`);
    $('dBody').querySelectorAll('button').forEach(b => b.onclick = () => { const k = b.dataset.k; s[k] = !s[k]; if (k === 'timer' && !s.timer) stopTimer(); apply(); save(); settings(); $('dBody').querySelector(`[data-k=${k}]`).focus(); });
  }
  const SIZES = [.95, 1.08, 1.2, 1.32, 1.5, 1.7, 1.95, 2.25];
  function apply() {
    SND.set(db.set.snd); const z = db.set.size; document.documentElement.style.setProperty('--fs', SIZES[z] + 'rem');
    $('bMinus').disabled = z === 0; $('bPlus').disabled = z === SIZES.length - 1;
  }
  // تغيير الحجم من دون أن يضيع السطر الذي تقرؤه
  function resize(d) { const a = where(); db.set.size = Math.max(0, Math.min(SIZES.length - 1, db.set.size + d)); apply(); goTo(a); keep(); save(); }

  function tree(want) {
    const open_ = CH.filter(c => c && c.ids.some(id => db.found[id])), n0 = typeof want === 'number' ? want : S[run.cur].ch, c = open_.find(x => x.n === n0) || open_[0];
    const rows = [], W = 900, H = 66, pos = {};
    for (const id of c.ids) (rows[S[id].r] ||= []).push(id);
    rows.forEach((r, y) => r.forEach((id, i) => pos[id] = [W - (i + .5) * W / r.length, y * H + 24]));
    const on = {}; run.path.forEach((id, i) => { if (i) on[run.path[i - 1] + '>' + id] = 1; });
    let e = '', n = '';
    for (const id of c.ids) for (const q of S[id].choices) if (q.to && pos[q.to] && S[q.to].r > S[id].r && db.found[id]) { const [a, b] = pos[id], [x, y] = pos[q.to], m = (b + y) / 2; e += `<path class="${on[id + '>' + q.to] ? 'on' : ''}" d="M${a} ${b + 17}C${a} ${m} ${x} ${m} ${x} ${y - 17}"/>`; }
    for (const id of c.ids) {
      const [x, y] = pos[id], bw = Math.min(168, W / rows[S[id].r].length - 10), k = db.found[id], go = k && db.done[c.n] && db.snaps[id];
      n += `<g class="${k ? '' : 'u '}${run.path.includes(id) ? 'me ' : ''}${id === run.cur && run.path.length ? 'now ' : ''}${go ? 'go' : ''}" ${go ? `data-id="${id}" tabindex="0" role="button"` : ''}><rect x="${x - bw / 2}" y="${y - 17}" width="${bw}" height="34" rx="4"/><text x="${x}" y="${y + 5}">${k ? S[id].title : '؟'}</text></g>`;
    }
    const tabs = open_.length > 1 ? `<div class="tabs">${open_.map(x => `<button data-n="${x.n}" aria-pressed="${x === c}">${x.n}<span>. ${x.title}</span></button>`).join('')}</div>` : '';
    open('شجرة المسارات', `${tabs}<p>${db.done[c.n] ? 'اضغط على أي لحظة عشتها لتعود إليها وتختار غير ما اخترت.' : 'حين تنهي الفصل ستستطيع العودة إلى أي لحظة منه. أما الآن، فكما في الحياة.'}</p><div class="pan"><svg id="tree" viewBox="0 0 ${W} ${rows.length * H}">${e}${n}</svg></div>`);
    $('dBody').querySelectorAll('.tabs button').forEach(b => b.onclick = () => tree(+b.dataset.n));
    $('dBody').querySelectorAll('.go').forEach(q => { q.onclick = () => { run = copy(db.snaps[q.dataset.id]); db.run = run; save(); dlg.close(); SND.init(); render(); }; q.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); q.onclick(); } }; });
    const now = $('dBody').querySelector('.now'); if (now && typeof want !== 'number') now.scrollIntoView({ block: 'center', inline: 'center' });
  }

  const fresh = () => { SND.init(); run = blank(); enter('start'); };
  $('bNew').onclick = () => {
    if (!db.run || !db.run.path.length || S[db.run.cur].fin) return fresh();
    open('ابدأ من جديد؟', `<p>أنت الآن عند «${S[db.run.cur].title}». إذا بدأت من جديد سيضيع مكانك في هذه القراءة، وتبقى المشاهد التي اكتشفتها في الشجرة.</p><div class="row"><button id="yNew">ابدأ من جديد</button><button id="nNew">أكمل القراءة</button></div>`);
    $('yNew').onclick = () => { dlg.close(); fresh(); }; $('nNew').onclick = () => { dlg.close(); $('bContinue').click(); };
  };
  $('bContinue').onclick = () => { SND.init(); render(true); };
  $('bPlus').onclick = () => resize(1); $('bMinus').onclick = () => resize(-1);
  $('bHome').onclick = home; $('bNotes').onclick = notes; $('bTree').onclick = $('bTreeHome').onclick = () => tree(); $('bSet').onclick = settings;
  $('page').addEventListener('click', e => { if (flush && !e.target.closest('#choices')) flush(); });
  addEventListener('keydown', e => {
    if (dlg.open || $('read').hidden) return;
    if ((e.key === ' ' || e.key === 'Enter') && flush && !e.target.closest('header')) { e.preventDefault(); flush(); }
    else if (/^[1-9]$/.test(e.key)) $('choices').children[e.key - 1]?.click();
  });
  apply(); home(); rain();
})();
