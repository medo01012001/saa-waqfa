// فحص القصة كلها: node tools/check.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const files = ['chapter1', 'lib', 'chapter2', 'chapter3', 'chapter4', 'chapter5', 'chapter6', 'chapter7'];
const box = { console }; box.window = box; vm.createContext(box);
for (const f of files) vm.runInContext(fs.readFileSync(path.join(__dirname, '../story', f + '.js'), 'utf8'), box, f);
const S = box.STORY, C = box.CLUES, seen = new Set(), cl = new Set(), ends = {}, para = new Set(), runs = [];
const art = fs.readFileSync(path.join(__dirname, '../art.js'), 'utf8');
let bad = 0; const err = m => { bad++; console.log('ERR', m); };
for (const k in S) {
  const s = S[k];
  for (const c of s.choices) if (c.to && !S[c.to]) err(k + ' -> ' + c.to);
  if (s.timeout && !S[s.timeout]) err(k + ' timeout');
  if (s.next && !S[s.next]) err(k + ' next');
  for (const c of [s.clue, ...(s.also || [])]) if (c && !C[c]) err(k + ' clue ' + c);
  if (!new RegExp('\\b' + s.art + ': \\(').test(art)) err(k + ' art ' + s.art);
  if (s.fin && !box.ENDS[k]) err(k + ' not in ENDS');
}
for (let i = 0; i < 40000; i++) {
  const run = { f: {}, trust: {}, clues: [] }; let id = 'start', p = 0, w = 0, E = i % 4;
  const bump = a => { for (const k in a || {}) run.trust[k] = (run.trust[k] || 0) + a[k]; };
  for (;;) {
    const s = S[id]; seen.add(id); p++;
    Object.assign(run.f, s.set); bump(s.add);
    for (const c of [s.clue, ...(s.also || [])]) if (c && !run.clues.includes(c)) { run.clues.push(c); cl.add(c); }
    const V = box.VIEW(run, E);
    s.text.forEach((t, j) => { if (typeof t === 'string' || t.if(V)) { para.add(id + j); w += (t.t || t).split(' ').length; } });
    if (s.fin) { ends[id] = (ends[id] || 0) + 1; break; }
    if (s.end) { id = s.next; continue; }
    const o = s.choices.filter(c => c.to && (!c.if || c.if(V)));
    if (!o.length || p > 400) { err('dead end ' + id); break; }
    if (s.timeout && Math.random() < .1) { id = s.timeout; continue; }
    const c = o[Math.random() * o.length | 0]; Object.assign(run.f, c.set); bump(c.add); id = c.to;
  }
  runs.push([p, w]);
}
for (const k in S) { if (!seen.has(k)) err('unreached scene ' + k); S[k].text.forEach((t, j) => { if (!para.has(k + j)) err('never shown ' + k + ' #' + j); }); }
for (const k in C) if (!cl.has(k)) err('unreached clue ' + k);
for (const k in box.ENDS) if (!ends[k]) err('unreached ending ' + k);
const avg = i => Math.round(runs.reduce((a, x) => a + x[i], 0) / runs.length);
const words = Object.values(S).flatMap(s => s.text).reduce((a, t) => a + (t.t || t).split(' ').length, 0);
console.log(Object.keys(S).length, 'scenes |', words, 'words |', Object.keys(C).length, 'clues |', Object.keys(ends).length, 'endings | per run:', avg(0), 'scenes,', avg(1), 'words | errors', bad);
console.log(box.CHS.filter(Boolean).map(c => c.n + ':' + c.ids.length).join(' '));
