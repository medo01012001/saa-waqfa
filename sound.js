// الصوت كله مولّد: مطر، بحر، دقات ساعة، اهتزاز هاتف
window.SND = (() => {
  let ctx, master, rain, sea, ticker, next = 0, mode = 'none', on = true;
  function init() {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? 1 : 0; master.connect(ctx.destination);
    const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = b.getChannelData(0);
    let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = .97 * l + .03 * w; d[i] = w * .35 + l * 2.2; }
    const bed = (type, freq) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; s.loop = true; f.type = type; f.frequency.value = freq; g.gain.value = 0; s.connect(f).connect(g).connect(master); s.start(); return g; };
    rain = bed('lowpass', 2600); sea = bed('lowpass', 420);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(), sw = ctx.createGain(); lfo.frequency.value = .11; lg.gain.value = .35; sw.gain.value = .65; lfo.connect(lg).connect(sw.gain); lfo.start(); sea.disconnect(); sea.connect(sw).connect(master);
    ticker = setInterval(tick, 200); amb(mode);
  }
  function click(t, f, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .4, t + .03); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .05); o.connect(g).connect(master); o.start(t); o.stop(t + .06); }
  let n = 0;
  function tick() {
    if (mode !== 'tick' && mode !== 'ticks' || document.hidden) return;
    const t = ctx.currentTime; if (next < t) next = t + .05;
    while (next < t + .4) {
      n++; click(next, n % 2 ? 2100 : 1600, .11);
      if (mode === 'ticks') for (let i = 0; i < 5; i++) click(next + Math.random() * .48, 900 + Math.random() * 2600, .012 + Math.random() * .04);
      next += mode === 'ticks' ? .5 : 1;
    }
  }
  function amb(m) {
    mode = m; if (!ctx) return; const t = ctx.currentTime;
    rain.gain.setTargetAtTime(m === 'rain' ? .1 : 0, t, .8); sea.gain.setTargetAtTime(m === 'sea' ? .35 : 0, t, .8);
  }
  function buzz() { if (!ctx) return; for (let i = 0; i < 5; i++) { const t = ctx.currentTime + i * 1.8, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 92; f.type = 'lowpass'; f.frequency.value = 380; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .03); g.gain.setValueAtTime(.16, t + .7); g.gain.linearRampToValueAtTime(0, t + .76); o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + .8); live.push(g); } }
  let live = [];
  function hush() { live.forEach(g => g.disconnect()); live = []; }
  function hit() { if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(74, t); o.frequency.exponentialRampToValueAtTime(38, t + .7); g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.0001, t + .9); o.connect(g).connect(master); o.start(t); o.stop(t + 1); }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return { init, amb, buzz, hush, hit, set(v) { on = v; if (master) master.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, .1); } };
})();
