(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  // ---------- words ----------
  const WORDS = {
    en: { title: 'Kids Piano', sound: 'Sound', keys: 'Piano keys', piano: 'Piano', bells: 'Bells', flute: 'Flute', next: 'Next song', song: 'Song', stop: 'Stop',
      songAria: 'Song: follow the star', stopAria: 'Stop song', full: 'Full screen', high: 'High ', then: '. Next: ', done: 'You did it!',
      songs: ['Twinkle Twinkle', 'Mary Had a Little Lamb', 'Ode to Joy'] },
    es: { title: 'Piano para niños', sound: 'Sonido', keys: 'Teclas del piano', piano: 'Piano', bells: 'Campanas', flute: 'Flauta', next: 'Otra canción', song: 'Canción', stop: 'Parar',
      songAria: 'Canción: sigue la estrella', stopAria: 'Parar canción', full: 'Pantalla completa', high: 'Agudo: ', then: '. Sigue: ', done: '¡Lo lograste!',
      songs: ['Estrellita', 'María tenía un corderito', 'Himno a la Alegría'] }
  };
  const asked = new URLSearchParams(location.search).get('lang');
  const lang = WORDS[asked] ? asked : (navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en';
  const W = WORDS[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = W[el.dataset.t]; });
  document.querySelectorAll('[data-t-label]').forEach((el) => el.setAttribute('aria-label', W[el.dataset.tLabel]));

  // remembered choices; private windows can refuse storage
  const load = (k) => { try { return localStorage.getItem('kp-' + k); } catch { return null; } };
  const save = (k, v) => { try { localStorage.setItem('kp-' + k, v); } catch { /* keep playing */ } };

  // ---------- keys: [letter, solfa, pitch, color, shade, hat, stalk] ----------
  const NOTES = [
    ['C', 'Do', 261.63, '#FF6257', '#C9302A', 'M10 -10a13 13 0 1 0 26 0a13 13 0 1 0 -26 0M64 -10a13 13 0 1 0 26 0a13 13 0 1 0 -26 0', ''],
    ['D', 'Re', 293.66, '#FF9A2E', '#CC6600', 'M16 -22a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M72 -22a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', 'M38 4Q36 -14 22 -22M62 4Q64 -14 78 -22'],
    ['E', 'Mi', 329.63, '#FFD93B', '#D99A00', 'M28 2L22 -20L38 -9L50 -30L62 -9L78 -20L72 2Z', ''],
    ['F', 'Fa', 349.23, '#58CF62', '#23913A', 'M50 -10Q28 -12 22 -30Q48 -32 50 -10ZM50 -10Q72 -12 78 -30Q52 -32 50 -10Z', 'M50 4V-10'],
    ['G', 'Sol', 392.00, '#2CCBC2', '#0B8780', 'M24 2Q24 -24 38 -18Q44 -36 56 -20Q74 -26 76 2Q50 -8 24 2Z', ''],
    ['A', 'La', 440.00, '#62ADFF', '#2470CC', 'M36 0C20 -12 22 -32 32 -32S46 -14 42 0ZM64 0C80 -12 78 -32 68 -32S54 -14 58 0Z', ''],
    ['B', 'Si', 493.88, '#B892FF', '#7748D1', 'M50 -33L54.1 -23.7L64.3 -22.6L56.7 -15.8L58.8 -5.9L50 -11L41.2 -5.9L43.3 -15.8L35.7 -22.6L45.9 -23.7Z', 'M50 6V-8'],
    ['C', 'Do', 523.25, '#FF8AC4', '#D13F88', 'M50 -10L27 -25Q20 -10 27 5ZM50 -10L73 -25Q80 -10 73 5Z', 'M50 -14V-6']
  ];
  // numbers are key positions; repeated notes repeat
  const TUNES = ['004455433221104433221443322100445543322110', '21012221112442101222211210', '223443210012211223443210012100'];

  const INK = '#1B1036';
  const face = (i, shade, hat, stalk) => {
    const gap = 27 - i * 1.3, w = 25 - i * 1.7, eye = 10.5 - i * 0.25;
    const eyes = [50 - gap, 50 + gap].map((x) => `<circle cx="${x}" cy="24" r="${eye}" fill="${INK}"/><circle cx="${x + 3}" cy="20" r="3.4" fill="#fff"/>`).join('');
    return `<svg viewBox="0 -36 100 120">
      <path d="${stalk || 'M0 0'}" fill="none" stroke="${shade}" stroke-width="6" stroke-linecap="${stalk ? 'round' : 'butt'}"/>
      <path d="${hat}" fill="${shade}" stroke="${shade}" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="${38 - gap}" cy="45" rx="8" ry="5" fill="${shade}"/><ellipse cx="${62 + gap}" cy="45" rx="8" ry="5" fill="${shade}"/>
      ${eyes}
      <g class="open"><ellipse cx="50" cy="60" rx="${w * 0.85}" ry="18" fill="${INK}"/><ellipse cx="50" cy="70" rx="${w * 0.5}" ry="7" fill="#fff"/></g>
      <path class="smile" d="M ${50 - w} 52 Q 50 ${76 - i} ${50 + w} 52" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    </svg>
    <svg class="fly" viewBox="0 0 40 48">
      <path d="M14 38V8L35 3V33" fill="none" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
      <ellipse cx="9" cy="39" rx="9" ry="7" fill="${INK}" stroke="${INK}" stroke-width="5"/><ellipse cx="30" cy="34" rx="9" ry="7" fill="${INK}" stroke="${INK}" stroke-width="5"/>
      <path d="M14 38V8L35 3V33" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="9" cy="39" rx="7" ry="5" fill="#fff"/><ellipse cx="30" cy="34" rx="7" ry="5" fill="#fff"/>
    </svg>`;
  };
  const STAR = `<svg class="star" aria-hidden="true" viewBox="-54 -54 108 108" hidden><path d="M0 -46L13 -16L45 -14L20 7L28 38L0 21L-28 38L-20 7L-45 -14L-13 -16Z" fill="#fff" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/></svg>`;

  const keys = NOTES.map(([, , , color, shade, hat, stalk], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'key ' + (i < 4 ? 'hi' : 'lo');
    b.innerHTML = `${STAR}<span class="before" aria-hidden="true"></span><span class="face" aria-hidden="true">${face(i, shade, hat, stalk)}</span><span class="name"></span><span class="after" aria-hidden="true"></span>`;
    for (const [k, v] of [['--color', color], ['--shade', shade], ['--before', 7.3 - i], ['--after', i + 0.3]]) b.style.setProperty(k, v);
    b.addEventListener('click', (e) => clicked(e, i));
    $('keys').append(b);
    return { el: b, name: b.querySelector('.name'), fly: b.querySelector('.fly'), star: b.querySelector('.star') };
  });

  // ---------- state ----------
  const SOUNDS = {
    // each part: wave, pitch multiple, loudness, attack seconds, length seconds
    piano: [['triangle', 1, 0.5, 0.006, 1.8], ['sine', 2, 0.18, 0.004, 1.1], ['sine', 3, 0.08, 0.003, 0.6], ['sine', 4, 0.04, 0.002, 0.3]],
    bells: [['sine', 2, 0.4, 0.003, 2.2], ['sine', 5.4, 0.12, 0.002, 0.9], ['sine', 8.1, 0.05, 0.002, 0.4]],
    flute: [['sine', 1, 0.5, 0.07, 1.1], ['triangle', 2, 0.07, 0.09, 0.9]]
  };
  let sound = SOUNDS[load('sound')] ? load('sound') : 'piano';
  let solfa = (load('names') || (lang === 'es' ? 'solfa' : 'letters')) === 'solfa';
  let song = -1, step = 0, done = false, again = 0;
  const held = new Map(); // finger -> key

  const nameOf = (i) => (i === 7 ? W.high : '') + NOTES[i][solfa ? 1 : 0];

  // swaps between two identical animations, so a repeat always restarts it
  const replay = (el) => { const a = el.classList.contains('a'); el.classList.toggle('a', !a); el.classList.toggle('b', a); };

  function drawHeld() {
    const lit = new Set(held.values());
    keys.forEach((k, i) => k.el.classList.toggle('on', done || lit.has(i)));
  }
  function draw() {
    const singing = song >= 0;
    const target = singing && !done ? Number(TUNES[song][step]) : -1;
    keys.forEach((k, i) => {
      k.name.textContent = NOTES[i][solfa ? 1 : 0];
      k.el.setAttribute('aria-label', nameOf(i));
      k.star.toggleAttribute('hidden', i !== target);
      if (i === target) replay(k.star);
    });
    document.querySelectorAll('[data-sound]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.sound === sound);
      b.setAttribute('aria-label', W[b.dataset.sound]);
    });
    $('names').setAttribute('aria-pressed', solfa);
    $('sounds').hidden = $('names').hidden = singing;
    $('full').hidden = singing || !canFull;
    $('songInfo').hidden = $('next').hidden = !singing;
    $('next').setAttribute('aria-label', W.next);
    $('song').classList.toggle('on', singing);
    $('song').setAttribute('aria-label', singing ? W.stopAria : W.songAria);
    $('songText').textContent = singing ? W.stop : W.song;
    $('songIcon').setAttribute('d', singing ? 'M6 6L18 18M18 6L6 18' : 'M12 3L14.8 9L21.4 9.8L16.5 14.2L17.9 20.8L12 17.4L6.1 20.8L7.5 14.2L2.6 9.8L9.2 9Z');
    $('songTitle').textContent = !singing ? '' : done ? W.done : W.songs[song];
    $('fill').style.width = singing ? (100 * step / TUNES[song].length) + '%' : '0';
    $('say').textContent = !singing ? '' : done ? W.done : W.songs[song] + W.then + nameOf(target);
    drawHeld();
  }

  // ---------- sound ----------
  let ctx, out;
  function wake() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older iPhones */ }
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = 0.5;
      const comp = ctx.createDynamicsCompressor();
      out.connect(comp).connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  function play(i) {
    replay(keys[i].fly);
    if (wake()) {
      const t = ctx.currentTime + 0.005;
      for (const [wave, mult, loud, attack, len] of SOUNDS[sound]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = wave;
        o.frequency.value = NOTES[i][2] * mult;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(loud, t + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + len + 0.05);
      }
    }
    follow(i);
  }

  // ---------- follow the star ----------
  function follow(i) {
    if (song < 0 || done || i !== Number(TUNES[song][step])) return; // other keys still sound, nothing is ever "wrong"
    step++;
    if (step === TUNES[song].length) {
      done = true;
      keys.forEach((k) => replay(k.fly));
      again = setTimeout(() => start(song), 2600);
    }
    draw();
  }
  function start(n) {
    clearTimeout(again);
    song = n; step = 0; done = false;
    draw();
  }

  // ---------- fingers, mouse, keyboard ----------
  function keyAt(e) {
    let best = -1, near = 40; // px: a finger in the gap still plays the closest key
    keys.forEach((k, i) => {
      const r = k.el.getBoundingClientRect();
      const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
      if (d < near) { near = d; best = i; }
    });
    return best;
  }
  const box = $('keys');
  function press(e) {
    const i = keyAt(e);
    if (held.get(e.pointerId) === i) return;
    held.set(e.pointerId, i);
    if (i >= 0) play(i);
    drawHeld();
  }
  function lift(e) {
    if (!held.has(e.pointerId)) return;
    if (e.type === 'pointerup') wake(); // phones only unlock sound when the first finger lifts
    held.delete(e.pointerId);
    drawHeld();
  }
  box.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button === 0) press(e); });
  box.addEventListener('pointermove', (e) => {
    if (!held.has(e.pointerId)) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) lift(e); else press(e);
  });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(t, lift);
  box.addEventListener('contextmenu', (e) => e.preventDefault());
  function clicked(e, i) {
    if (e.detail !== 0) { wake(); return; } // touches already played on the way down; 0 = keyboard or screen reader
    play(i);
    held.set('k' + i, i);
    drawHeld();
    setTimeout(() => { held.delete('k' + i); drawHeld(); }, 280);
  }

  // ---------- buttons ----------
  const root = document.documentElement;
  const canFull = !!(document.fullscreenEnabled && root.requestFullscreen);
  $('full').setAttribute('aria-label', W.full);
  $('full').addEventListener('click', () => {
    (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen({ navigationUI: 'hide' })).catch(() => {});
  });
  document.addEventListener('fullscreenchange', () => $('full').setAttribute('aria-pressed', !!document.fullscreenElement));
  document.querySelectorAll('[data-sound]').forEach((b) => b.addEventListener('click', () => { wake(); sound = b.dataset.sound; save('sound', sound); draw(); }));
  $('names').addEventListener('click', () => { solfa = !solfa; save('names', solfa ? 'solfa' : 'letters'); draw(); });
  $('song').addEventListener('click', () => { wake(); start(song >= 0 ? -1 : 0); });
  $('next').addEventListener('click', () => start((song + 1) % TUNES.length));

  draw();
})();
