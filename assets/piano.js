(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  // ---------- words ----------
  const WORDS = {
    en: { title: 'Kids Piano', sound: 'Sound', keys: 'Piano keys', piano: 'Piano', bells: 'Bells', flute: 'Flute', next: 'Next song', song: 'Song', stop: 'Stop',
      songAria: 'Song: follow the star', stopAria: 'Stop song', full: 'Full screen',
      send: 'Send', close: 'Close', sheetTitle: 'Who is it for?', grown: 'Ask a grown-up to help you send it.', copy: 'Copy message', copied: 'Copied', more: 'More ways',
      who: { cousin: 'My cousin', sister: 'My sister', brother: 'My brother', grand: 'My grandparents', friend: 'My friend', home: 'My family' },
      msg: (who) => `A piano for ${who ? who.toLowerCase() : 'the little ones'} 🎹 Big color keys and easy songs to play together. Free, nothing to install.`,
      songMsg: (who) => `A little song for ${who ? who.toLowerCase() : 'you'} 🎵 Open it and the piano will play it. Then you can send one back.`,
      what: 'What to send', mySong: 'My song', thePiano: 'The piano', listen: 'Listen', tip: 'Play a song first and you can send it too.',
      gift: (who) => `A little song for ${who ? who.toLowerCase() : 'you'}`, giftText: 'Someone played this on the piano and sent it to you.', hear: 'Hear it', skip: 'Just play the piano',
      turn: 'Now it is your turn', turnText: 'Play a song on the keys, then tap Send to send one back.', play: 'Play my song', again: 'Hear it again', ready: 'Your song is ready to send.',
      high: 'High ', then: '. Next: ', done: 'You did it!',
      songs: ['Twinkle Twinkle', 'Mary Had a Little Lamb', 'Ode to Joy', 'London Bridge', 'Row, Row, Row Your Boat', 'When the Saints', 'Jingle Bells', 'Oh! Susanna'] },
    es: { title: 'Piano para niños', sound: 'Sonido', keys: 'Teclas del piano', piano: 'Piano', bells: 'Campanas', flute: 'Flauta', next: 'Otra canción', song: 'Canción', stop: 'Parar',
      songAria: 'Canción: sigue la estrella', stopAria: 'Parar canción', full: 'Pantalla completa',
      send: 'Enviar', close: 'Cerrar', sheetTitle: '¿Para quién es?', grown: 'Pide ayuda a un adulto para enviarlo.', copy: 'Copiar mensaje', copied: 'Copiado', more: 'Más opciones',
      who: { cousin: 'Mi prima', primo: 'Mi primo', sister: 'Mi hermana', brother: 'Mi hermano', grand: 'Mis abuelos', friend: 'Mis amigos' },
      msg: (who) => `Un piano para ${who ? who.toLowerCase() : 'los más pequeños'} 🎹 Teclas grandes de colores y canciones fáciles para tocar juntos. Gratis y sin instalar nada.`,
      songMsg: (who) => `Una cancioncita para ${who ? who.toLowerCase() : 'ti'} 🎵 Ábrela y el piano la toca. Después puedes mandar una de regreso.`,
      what: 'Qué enviar', mySong: 'Mi canción', thePiano: 'El piano', listen: 'Escuchar', tip: 'Toca una canción primero y también podrás enviarla.',
      gift: (who) => `Una cancioncita para ${who ? who.toLowerCase() : 'ti'}`, giftText: 'Alguien la tocó en el piano y te la mandó.', hear: 'Escucharla', skip: 'Solo tocar el piano',
      turn: 'Ahora te toca a ti', turnText: 'Toca una canción en las teclas y luego toca Enviar para mandar una de regreso.', play: 'Tocar mi canción', again: 'Escuchar otra vez', ready: 'Tu canción está lista para enviar.',
      high: 'Agudo: ', then: '. Sigue: ', done: '¡Lo lograste!',
      songs: ['Estrellita', 'María tenía un corderito', 'Himno a la Alegría', 'El puente de Londres', 'Rema, rema tu barca', 'Cuando los santos', 'Jingle Bells', '¡Oh! Susana'] }
  };
  const asked = new URLSearchParams(location.search).get('lang');
  const lang = WORDS[asked] ? asked : /^\/es\/?$/.test(location.pathname) ? 'es' : (navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en';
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
  // all traditional or public domain: Twinkle Twinkle, Mary Had a Little Lamb, Ode to Joy (Beethoven 1824), London Bridge,
  // Row Row Row Your Boat (1852), When the Saints (spiritual), Jingle Bells (Pierpont 1857), Oh! Susanna (Foster 1848)
  const TUNES = ['004455433221104433221443322100445543322110', '21012221112442101222211210', '223443210012211223443210012100',
    '454323412323445432341420', '000122123477744422200043210', '02340234023420212210024432342010',
    '222222240123333322222112142222222401233333222244310',
    '0124454201221010124454201221103355544201012445420122110'];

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
  let take = [], last = 0; // what the child just played: [key, milliseconds since the note before]
  let gift = null, playing = 0; // a song that arrived in the link, and the timer that plays it
  const held = new Map(); // finger -> key

  const nameOf = (i) => (i === 7 ? W.high : '') + NOTES[i][solfa ? 1 : 0];

  // swaps between two identical animations, so a repeat always restarts it
  const replay = (el) => { const a = el.classList.contains('a'); el.classList.toggle('a', !a); el.classList.toggle('b', a); };

  function drawHeld() {
    const lit = new Set(held.values());
    keys.forEach((k, i) => k.el.classList.toggle('on', done || lit.has(i)));
  }
  function draw() {
    const singing = song >= 0, busy = singing || !!playing;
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
    $('sounds').hidden = $('names').hidden = busy;
    $('send').hidden = busy && !done; // a finished song can be sent right away
    $('full').hidden = busy || !canFull;
    $('songInfo').hidden = !busy;
    $('next').hidden = !singing || done;
    $('next').setAttribute('aria-label', W.next);
    $('song').classList.toggle('on', busy);
    $('song').setAttribute('aria-label', busy ? W.stopAria : W.songAria);
    $('songText').textContent = busy ? W.stop : W.song;
    $('songIcon').setAttribute('d', busy ? 'M6 6L18 18M18 6L6 18' : 'M12 3L14.8 9L21.4 9.8L16.5 14.2L17.9 20.8L12 17.4L6.1 20.8L7.5 14.2L2.6 9.8L9.2 9Z');
    $('songTitle').textContent = playing ? W.gift(gift.name) : !singing ? '' : done ? W.done : W.songs[song];
    $('fill').style.width = playing ? (100 * gift.at / gift.notes.length) + '%' : singing ? (100 * step / TUNES[song].length) + '%' : '0';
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
  function tone(i) {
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
  }
  function play(i) {
    const now = performance.now();
    if (now - last > 5000) take = []; // a long pause starts a new song
    if (!done && !playing) take = [...take, [i, take.length ? now - last : 0]].slice(-64);
    last = now;
    offerSend();
    replay(keys[i].fly);
    tone(i);
    follow(i);
  }

  // ---------- follow the star ----------
  function follow(i) {
    if (song < 0 || done || i !== Number(TUNES[song][step])) return; // other keys still sound, nothing is ever "wrong"
    step++;
    if (step === TUNES[song].length) {
      done = true;
      keys.forEach((k) => replay(k.fly));
      again = setTimeout(() => start(song), 6000);
    }
    draw();
  }
  function start(n) {
    clearTimeout(again);
    song = n; step = 0; done = false;
    if (n >= 0) take = [];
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

  // ---------- send it to someone ----------
  const SITE = 'https://kidspiano.brainstormslab.com/' + (lang === 'es' ? 'es' : '');
  // each person borrows a character from the keys
  const FRIENDS = { cousin: 5, primo: 1, sister: 7, brother: 0, grand: 2, friend: 3, home: 6 };
  const track = (way) => { try { window.umami.track('share', { way, song: withSong, who: who || 'anyone', lang }); } catch { /* blocked or offline */ } };
  let who = '', withSong = false;
  const text = () => (withSong ? W.songMsg : W.msg)(who && W.who[who]);

  // A song travels inside the link: a key (0-7) and a pause (0-z, 60 ms each) per note. Nothing is stored anywhere.
  // It sits after the #, which browsers never send to a server.
  const pack = (notes) => notes.map(([i, gap]) => i + Math.min(35, Math.round(gap / 60)).toString(36)).join('');
  const unpack = (code) => code.match(/../g).map((n) => [Number(n[0]), parseInt(n[1], 36) * 60]);
  const link = () => SITE + (withSong ? '#s=' + pack(take) + (who ? '&w=' + who : '') : '');

  const people = Object.entries(W.who).map(([id, label]) => {
    const i = FRIENDS[id], [, , , color, shade, hat, stalk] = NOTES[i];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'person';
    b.innerHTML = `<span class="face" aria-hidden="true">${face(i, shade, hat, stalk)}</span><span></span>`;
    b.lastChild.textContent = label;
    b.style.setProperty('--color', color);
    b.style.setProperty('--shade', shade);
    b.addEventListener('click', () => { who = who === id ? '' : id; if (who) tone(i); drawSheet(); });
    $('who').append(b);
    return { id, el: b };
  });
  function drawSheet() {
    people.forEach((p) => { p.el.setAttribute('aria-pressed', p.id === who); p.el.classList.toggle('on', p.id === who); });
    $('bubble').textContent = text();
    const has = take.length >= 3;
    $('pick').hidden = !has;
    $('tip').hidden = has;
    $('pickSong').setAttribute('aria-pressed', withSong);
    $('pickPiano').setAttribute('aria-pressed', !withSong);
    $('listen').hidden = !withSong;
    $('fb').hidden = withSong; // Facebook drops everything after the #, so a song would get lost there
    $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(text() + '\n' + link());
    $('fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(SITE);
    $('copy').textContent = W.copy;
  }
  $('send').setAttribute('aria-label', W.send);
  $('send').addEventListener('click', () => {
    clearTimeout(again); // a finished song waits while the sheet is open
    $('send').classList.remove('nudge');
    withSong = take.length >= 3;
    drawSheet();
    $('sheet').showModal();
  });
  $('sheet').addEventListener('close', () => { clearTimeout(preview); if (done) start(song); });
  $('pickSong').addEventListener('click', () => { withSong = true; drawSheet(); });
  $('pickPiano').addEventListener('click', () => { withSong = false; clearTimeout(preview); drawSheet(); });

  // plays a list of notes one by one; each step hands back its timer so it can be stopped
  let preview = 0;
  function perform(notes, keep, each, end, n = 0) {
    if (n === notes.length) { keep(setTimeout(end, 900)); return; }
    each(notes[n][0], n);
    keep(setTimeout(() => perform(notes, keep, each, end, n + 1), n + 1 < notes.length ? Math.min(2100, notes[n + 1][1]) : 0));
  }
  $('listen').addEventListener('click', () => { clearTimeout(preview); perform(take, (t) => { preview = t; }, tone, () => {}); });

  // after a song arrives, the Send button waves once the child has played an answer
  let answering = false, wave = 0;
  function offerSend() {
    if (!answering || playing) return;
    clearTimeout(wave);
    wave = setTimeout(() => {
      if (take.length < 4 || $('sheet').open) return;
      answering = false;
      $('send').classList.add('nudge');
      $('say').textContent = W.ready;
    }, 1500);
  }

  // ---------- a song arrived in the link ----------
  const came = /^#s=((?:[0-7][0-9a-z]){3,64})(?:&w=([a-z]+))?/.exec(location.hash);
  function playGift() {
    $('gift').close();
    wake();
    try { window.umami.track('song-heard', { lang }); } catch { /* blocked or offline */ }
    perform(gift.notes, (t) => { playing = t; }, (i, n) => {
      gift.at = n + 1;
      replay(keys[i].fly);
      tone(i);
      held.set('gift' + n, i);
      setTimeout(() => { held.delete('gift' + n); drawHeld(); }, 260);
    }, () => { stopGift(); showGift(true); });
    // the bar follows along
    const follow = () => { if (playing) { $('fill').style.width = (100 * gift.at / gift.notes.length) + '%'; drawHeld(); requestAnimationFrame(follow); } };
    draw();
    follow();
  }
  function stopGift() { clearTimeout(playing); playing = 0; answering = true; draw(); }
  function showGift(after) {
    $('giftTitle').textContent = after ? W.turn : W.gift(gift.name);
    $('giftText').textContent = after ? W.turnText : W.giftText;
    $('giftPlay').textContent = after ? W.play : W.hear;
    $('giftSkip').textContent = after ? W.again : W.skip;
    $('giftPlay').onclick = after ? () => $('gift').close() : playGift;
    $('giftSkip').onclick = after ? playGift : () => $('gift').close();
    $('giver').classList.toggle('on', after);
    $('gift').showModal();
  }
  if (came) {
    const w = Object.hasOwn(FRIENDS, came[2]) ? came[2] : '';
    // words exist per language: a "primo" is a cousin in English
    gift = { notes: unpack(came[1]), at: 0, name: W.who[w] || (w === 'primo' ? W.who.cousin : '') };
    const i = w ? FRIENDS[w] : 4, [, , , color, shade, hat, stalk] = NOTES[i];
    $('giver').innerHTML = `<span class="face">${face(i, shade, hat, stalk)}</span>`;
    $('giver').style.setProperty('--color', color);
    $('giver').style.setProperty('--shade', shade);
    history.replaceState(null, '', location.pathname + location.search); // a reload starts on the plain piano
  }
  $('sheet').addEventListener('click', (e) => { if (e.target === $('sheet')) $('sheet').close(); }); // tap outside
  $('wa').addEventListener('click', () => track('whatsapp'));
  $('fb').addEventListener('click', () => track('facebook'));
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text() + '\n' + link()); } catch { window.prompt(W.copy, text() + ' ' + link()); return; }
    $('copy').textContent = $('sheetSay').textContent = W.copied;
    track('copy');
  });
  $('more').hidden = !navigator.share;
  $('more').addEventListener('click', () => navigator.share({ text: text(), url: link() }).then(() => track('more'), () => {}));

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
  $('song').addEventListener('click', () => { wake(); if (playing) stopGift(); else start(song >= 0 ? -1 : 0); });
  $('next').addEventListener('click', () => start((song + 1) % TUNES.length));

  // another song link opened while the piano is already on screen
  window.addEventListener('hashchange', () => { if (location.hash.startsWith('#s=')) location.reload(); });

  draw();
  if (gift) showGift(false);
})();
