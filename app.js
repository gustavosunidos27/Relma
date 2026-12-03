/* Motor do app: telas, modos de seleção, varredura, piscadas, olhar, ponteiro, calibração, IA e ajustes */
(function () {
  const { $, $$, esc } = R;
  const S = R.S;
  const toast = R.toast;
  const evt = m => { $('#evt').textContent = m; };
  const show = (sel, on) => $(sel).classList.toggle('hidden', !on);
  const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };

  // ================= ícones =================
  const P = {
    logo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M12 2v1.5M5 4.5l1 1.2M19 4.5l-1 1.2"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    calib: '<circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><circle cx="12" cy="12" r="2.5"/>',
    cam: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3z"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    speak: '<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    space: '<path d="M4 10v4h16v-4"/>',
    del: '<path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><path d="M18 9l-6 6M12 9l6 6"/>',
    ai: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    yesno: '<path d="M3 12l3 3 5-6"/><path d="M15 8l6 6M21 8l-6 6"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    home: '<path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    clear: '<path d="M20 20H8l-5-5 10-10 8 8-5 5"/><path d="M6 11l7 7"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    blink: '<path d="M2 10s3.5 5 10 5 10-5 10-5"/><path d="M5 13.5l-1.5 2M19 13.5l1.5 2M12 15v2.5M8.3 14.6l-.8 2.4M15.7 14.6l.8 2.4"/>',
    sides: '<path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/>',
    pointer: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M2 12s2-3 4-4M22 12s-2-3-4-4"/>',
    mouse: '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    install: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>'
  };
  const ic = n => P[n] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>` : '';
  $$('[data-ic]').forEach(el => el.insertAdjacentHTML('afterbegin', ic(el.dataset.ic)));
  const CATC = ['#ffd23f', '#5ec8ff', '#ff8fa3', '#7ee08a', '#c59bff', '#ffb26b', '#7de3d6'];

  // ================= modos =================
  const MODES = {
    piscada: { t: 'Piscar quando acender', pill: 'Piscada', ic: 'blink', d: 'Igual à prancheta: as linhas e depois as letras acendem uma de cada vez e ela pisca no que quer. O mais seguro para começar.', ok: () => true },
    olhar: { t: 'Olhar para um lado', pill: 'Olhar para os lados', ic: 'sides', d: 'A tela se divide em duas metades. Ela olha para o lado onde está o que quer, até sobrar uma letra. Olhar para cima volta ao começo.', ok: () => !!S.gazeCal },
    camcursor: { t: 'Apontar com os olhos', pill: 'Apontar com os olhos', ic: 'pointer', d: 'A câmera segue o olhar e move um círculo amarelo na tela, como um mouse. Ela escolhe parando o olhar no botão (ou olhando e piscando).', ok: () => R.ptr.ready() },
    cursor: { t: 'Mouse ou rastreador', pill: 'Mouse/rastreador', ic: 'mouse', d: 'Para rastreador ocular dedicado (ex.: Tobii), mouse de cabeça, ou para quem cuida usar com o mouse. Parar o cursor no botão escolhe.', ok: () => true }
  };
  function modeLabel() {
    const m = MODES[S.access] || MODES.piscada;
    $('#modeTxt').textContent = m.pill + (m.ok() ? '' : ' · calibrar');
    $('#meterThr').style.left = S.thr * 100 + '%';
    show('#btnRecenter', S.access === 'camcursor');
  }
  function openModes() {
    clearTimeout(timer);
    $('#modeCards').innerHTML = Object.entries(MODES).map(([k, m]) => `<button class="mcard ${S.access === k ? 'on' : ''}" data-m="${k}">${ic(m.ic)}<b>${esc(m.t)}</b><p>${esc(m.d)}</p><span class="tag ${m.ok() ? 'ok' : ''}">${k === 'piscada' || k === 'cursor' ? (k === 'piscada' ? (S.thr !== R.DEF.thr ? 'Calibrado' : 'Pronto para usar') : 'Pronto para usar') : (m.ok() ? 'Calibrado' : 'Precisa calibrar (≈ 30 s)')}</span></button>`).join('');
    show('#cfg', false); show('#modes', true);
  }
  function closeModes() { show('#modes', false); if (scr !== 'idle') restart(); }
  $('#modeCards').addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    const m = b.dataset.m; S.access = m; R.save(); show('#modes', false); modeLabel();
    if (scr === 'idle') { show('#start', false); scr = 'board'; }
    if (!MODES[m].ok()) { toast('Vamos calibrar este modo.'); calibFor(m); } else restart();
  });
  $('#modePill').onclick = openModes; $('#modesClose').onclick = closeModes;
  $('#goPos').onclick = openPos;
  function calibFor(m) {
    if (m === 'olhar') return calibGaze();
    if (m === 'camcursor') return calibPtr();
    if (m === 'cursor') { toast('Este modo usa a calibração do próprio rastreador ou do mouse de cabeça.'); return restart(); }
    return calibBlink();
  }

  // ================= texto =================
  let text = '';
  R.question = '';
  const curWord = () => { const m = text.match(/([^\s?,.]+)$/); return m ? m[1] : ''; };
  const setText = t => { text = t; $('#text').textContent = text; };
  const setQuestion = q => { R.question = q; $('#q').textContent = q ? 'Ouvi: "' + q + '"' : ''; };

  // ================= telas e linhas =================
  // scr: idle | board | cats | phr | casa | grp | yesno | alarm | paused | calib | pos
  let scr = 'idle', cat = null, grpIdx = 0, rows = [], aiSug = null;
  const GRID = ['board', 'cats', 'phr', 'casa', 'grp'];
  const isGrid = () => GRID.includes(scr);
  const pointing = () => S.access === 'camcursor' || S.access === 'cursor';

  const TOP = [
    { t: 'ESPAÇO', a: 'space', k: 'act', ic: 'space' }, { t: 'FALAR', a: 'speak', k: 'act', ic: 'speak' }, { t: 'APAGAR', a: 'del', k: 'act', ic: 'del' },
    { t: 'IA', a: 'ai', k: 'act', ic: 'ai', need: () => !!S.aiKey }, { t: 'FRASES', a: 'goCats', k: 'act', ic: 'chat' }, { t: 'CHAMAR', a: 'alarm', k: 'danger', ic: 'bell' }
  ];
  const BOTTOM = [
    { t: 'SIM / NÃO', a: 'yesno', k: 'act', ic: 'yesno' }, { t: 'ENVIAR', a: 'send', k: 'act', ic: 'send', need: () => !!(S.ntfyFam || S.ntfyCall) },
    { t: 'CASA', a: 'goCasa', k: 'act', ic: 'home', need: () => R.homeItems().length > 0 }, { t: 'LIMPAR', a: 'clear', k: 'act', ic: 'clear' }, { t: 'PAUSAR', a: 'pause', k: 'act', ic: 'pause' }
  ];

  function cats() {
    const out = []; let cur = null;
    for (const l of (S.phrasesTxt || '').split('\n')) {
      const s = l.trim(); if (!s) continue;
      if (s.startsWith('#')) { cur = { name: s.replace(/^#+/, '').trim() || 'Frases', items: [] }; out.push(cur); }
      else { if (!cur) { cur = { name: 'Frases', items: [] }; out.push(cur); } cur.items.push(s); }
    }
    const res = out.filter(c => c.items.length);
    if (R.hist.length) res.unshift({ name: 'Já falei', items: R.hist.slice(0, 12) });
    return res;
  }
  function letterRows() {
    const src = S.layout === 'custom' ? (S.rowsTxt || '').split('\n') : (R.LAYOUTS[S.layout] || R.LAYOUTS.freq);
    return src.map(l => l.trim()).filter(Boolean).map(l => ({ items: l.split(/\s+/).map(c => ({ t: c, a: 'char', v: c })) }));
  }
  function build() {
    const back = a => ({ items: [{ t: 'VOLTAR', a, k: 'act', ic: 'back' }] });
    if (scr === 'cats') {
      rows = chunk(cats().map((c, i) => ({ t: c.name, a: 'cat', v: c.name, k: 'act cat', c: CATC[i % CATC.length] })), 3).map(g => ({ items: g }));
      rows.push(back('goBoard')); return;
    }
    if (scr === 'phr') {
      const all = cats(), i = all.findIndex(x => x.name === cat), c = all[i];
      rows = chunk(c ? c.items : [], 3).map(g => ({ items: g.map(p => ({ t: p, a: 'phrase', v: p, k: 'phr cat', c: CATC[i % CATC.length] })) }));
      rows.push(back('goCats')); return;
    }
    if (scr === 'casa') {
      rows = chunk(R.homeItems(), 3).map(g => ({ items: g.map(h => ({ t: h.t, a: 'homeact', v: h.url, k: 'phr' })) }));
      rows.push(back('goBoard')); return;
    }
    if (scr === 'grp') {
      const r = letterRows()[grpIdx];
      rows = chunk(r ? r.items : [], 3).map(g => ({ items: g }));
      rows.push(back('goBoard')); return;
    }
    rows = [{ items: TOP.filter(i => !i.need || i.need()) }];
    if (aiSug && aiSug.length) rows.push({ items: aiSug.map(p => ({ t: p, a: 'aiphrase', v: p, k: 'ia' })) });
    const sg = R.words.suggest(curWord());
    if (sg.length) rows.push({ items: sg.map(w => ({ t: w, a: 'word', v: w, k: 'sug' })) });
    if (pointing() && S.bigKeys === '1') {
      const groups = letterRows().map((r, i) => ({ t: r.items.map(x => x.t).join(' '), a: 'grp', v: i, k: 'grp' }));
      rows.push(...chunk(groups, 3).map(g => ({ items: g })));
    } else rows.push(...letterRows());
    rows.push({ items: BOTTOM.filter(i => !i.need || i.need()) });
  }

  // ================= desenho =================
  function render() {
    if (!isGrid()) return;
    if (S.access === 'olhar') return renderSides();
    const b = $('#board'); b.style.gridTemplateRows = `repeat(${rows.length},minmax(0,1fr))`;
    const rh = b.clientHeight / rows.length, bw = b.clientWidth, ts = +S.textScale || 1;
    const fs = (it, n) => {
      const cw = bw / n - 14, len = Math.max(it.t.length, 1);
      if (/phr|ia/.test(it.k || '')) return Math.min(rh * 0.3 * ts, cw / (len * 0.55) * 2.2);
      if (it.ic) return Math.min(rh * 0.27 * ts, cw / (len * 0.66));
      if (/grp/.test(it.k || '')) return Math.min(rh * 0.4 * ts, cw / (len * 0.95));
      return Math.min(rh * (len > 2 ? 0.36 : 0.56) * ts, cw / (len * 0.66));
    };
    const scanning = S.access === 'piscada';
    b.innerHTML = rows.map((r, i) => `<div class="row ${scanning && level === 'rows' && i === ri ? 'on' : ''}">${r.items.map((it, j) =>
      `<button class="cell ${it.k || ''} ${scanning && level === 'items' && i === ri && j === ci ? 'on' : ''}" data-r="${i}" data-c="${j}" style="font-size:${Math.max(14, Math.round(fs(it, r.items.length)))}px${it.c ? ';--c:' + it.c : ''}">${it.ic ? ic(it.ic) : ''}<span>${esc(it.t)}</span></button>`).join('')}</div>`).join('');
    aim = null;
  }

  // ================= varredura (modo piscada) =================
  let level = 'rows', ri = 0, ci = 0, loops = 0, timer = null, due = 0, remaining = 0, frozen = false;
  function schedule(ms) { clearTimeout(timer); due = performance.now() + ms; timer = setTimeout(step, ms); }
  function restart() {
    if (!isGrid()) return;
    build(); level = 'rows'; ri = 0; ci = 0; loops = 0; frozen = false; clearTimeout(timer);
    if (S.access === 'olhar') { gzStart(); return; }
    render();
    if (S.access === 'piscada') schedule(+S.scanMs + +S.firstExtra);
  }
  R.restart = restart;
  function step() {
    if (frozen || !isGrid() || S.access !== 'piscada') return;
    if (level === 'rows') ri = (ri + 1) % rows.length;
    else { ci++; if (ci >= rows[ri].items.length) { ci = 0; loops++; if (loops >= 2) { level = 'rows'; loops = 0; } } }
    if (S.tick === '1') R.beep(level === 'rows' ? 520 : 700, 0.04, 0.06);
    render(); schedule(level === 'items' && ci === 0 ? +S.scanMs + +S.firstExtra : +S.scanMs);
  }
  function freeze() { if (frozen) return; frozen = true; remaining = Math.max(250, due - performance.now()); clearTimeout(timer); }
  function unfreeze() { if (!frozen) return; frozen = false; if (isGrid() && S.access === 'piscada') schedule(remaining); }

  function chooseAt(t) {
    if (!t || t.scr !== scr || !rows[t.ri]) return restart();
    if (t.level === 'rows') {
      const r = rows[t.ri];
      if (r.items.length === 1) return doItem(r.items[0]);
      level = 'items'; ri = t.ri; ci = 0; loops = 0; frozen = false; R.beep(660); render(); schedule(+S.scanMs + +S.firstExtra);
    } else {
      const it = rows[t.ri].items[t.ci];
      const el = document.querySelector(`.cell[data-r="${t.ri}"][data-c="${t.ci}"]`); if (el) el.classList.add('flash');
      R.beep(990); setTimeout(() => doItem(it), 180);
    }
  }

  // ================= ações =================
  function spoke(t) { R.addHist(t); R.words.learn(t); setQuestion(''); }
  function doItem(it) {
    if (!it) return restart();
    R.stat('sel');
    switch (it.a) {
      case 'char': setText(text + it.v.toLowerCase()); R.stat('letras'); if (scr === 'grp') scr = 'board'; break;
      case 'grp': grpIdx = it.v; scr = 'grp'; break;
      case 'word': { const w = curWord(); setText(text.slice(0, text.length - w.length) + it.v + ' '); break; }
      case 'space': setText(text + ' '); break;
      case 'del': setText(text.slice(0, -1)); break;
      case 'clear': setText(''); aiSug = null; break;
      case 'speak': if (text.trim()) { R.speak(text); spoke(text); toast('Falando…', 1500); } break;
      case 'ai': askAI(); break;
      case 'aiphrase': setText(it.v); aiSug = null; R.speak(it.v); spoke(it.v); break;
      case 'phrase': setText(it.v); R.speak(it.v); spoke(it.v); scr = 'board'; break;
      case 'goCats': scr = 'cats'; break;
      case 'cat': cat = it.v; scr = 'phr'; break;
      case 'goBoard': scr = 'board'; break;
      case 'goCasa': scr = 'casa'; break;
      case 'homeact': R.homeCall(it.v).then(ok => toast(ok ? 'Comando enviado: ' + it.t : 'Não consegui enviar: ' + it.t)); scr = 'board'; break;
      case 'send':
        if (!text.trim()) { toast('Escreva a mensagem primeiro'); break; }
        R.notify(S.ntfyFam || S.ntfyCall, text.trim(), false).then(ok => toast(ok ? 'Mensagem enviada' : 'Não consegui enviar (internet?)'));
        spoke(text); break;
      case 'yesno': return showYesNo();
      case 'alarm': return startAlarm();
      case 'pause': return pause();
    }
    restart();
  }

  // ================= sim/não, alarme, pausa =================
  function showYesNo() {
    scr = 'yesno'; clearTimeout(timer); show('#yesno', true);
    $('#ynHelp').textContent = {
      olhar: 'Olhe para o SIM ou para o NÃO · olhe para cima para voltar ao teclado',
      camcursor: 'Pare o olhar no SIM ou no NÃO · olhos fechados 3 s = voltar',
      cursor: 'Pare o cursor no SIM ou no NÃO · olhos fechados 3 s = voltar'
    }[S.access] || '1 piscada = SIM · 2 piscadas = NÃO · olhos fechados 3 s = voltar ao teclado';
  }
  function hideYesNo() { show('#yesno', false); scr = 'board'; restart(); }
  function yn(sim) { const el = $(sim ? '#ynSim' : '#ynNao'); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1200); R.speak(sim ? 'Sim' : 'Não'); R.beep(sim ? 990 : 440, 0.15); }
  function startAlarm() {
    scr = 'alarm'; clearTimeout(timer); show('#alarm', true); R.alarmSound(true);
    if (S.ntfyCall) R.notify(S.ntfyCall, S.nome + ' apertou CHAMAR. Vá até o quarto.', true)
      .then(ok => { $('#alarmSub').textContent = (ok ? 'Aviso enviado ao celular · ' : 'Aviso ao celular falhou · ') + 'Clique ou aperte qualquer tecla para parar'; });
  }
  function stopAlarm() { if (scr !== 'alarm') return; R.alarmSound(false); show('#alarm', false); scr = 'board'; restart(); toast('Alarme parado'); }
  function pause() { scr = 'paused'; clearTimeout(timer); show('#paused', true); activeMs = 0; }
  function resume() { show('#paused', false); scr = 'board'; restart(); R.beep(660); setTimeout(() => R.beep(990), 120); }

  // ================= piscadas =================
  let closed = false, src = null, closeT = 0, snapT = null, snapAim = null, pend = null, holdFired = false;
  function eyeClose(from) {
    if (closed || ['idle', 'calib', 'pos'].includes(scr)) return;
    closed = true; src = from; closeT = performance.now(); holdFired = false;
    if (!pend) { snapT = { scr, level, ri, ci }; snapAim = aim; }
    freeze();
  }
  function eyeOpen(cancel) {
    if (!closed) return;
    closed = false; const d = performance.now() - closeT; $('#holdFill').style.width = '0';
    if (holdFired) return;
    if (cancel || d < S.minBlink) { if (!pend) unfreeze(); if (!cancel) evt(`Piscada natural ignorada (${Math.round(d)} ms)`); return; }
    if (pend) { clearTimeout(pend); pend = null; evt(`Duas piscadas (${Math.round(d)} ms)`); onDouble(); }
    else pend = setTimeout(() => { pend = null; evt(`Uma piscada (${Math.round(d)} ms)`); onSingle(); }, +S.dblWin);
  }
  function onSingle() {
    if (scr === 'yesno') return yn(true);
    if (isGrid() && S.access === 'piscada') return chooseAt(snapT);
    if (isGrid() && S.access === 'camcursor' && S.ptrSelect === 'piscada' && snapAim && snapAim.isConnected) { R.beep(990); learnFrom(snapAim); return snapAim.click(); }
    unfreeze();
  }
  function onDouble() {
    if (scr === 'yesno') return yn(false);
    if (scr === 'alarm') return stopAlarm();
    if (!isGrid() || S.access === 'olhar') return unfreeze();
    R.stat('volta');
    if (S.access === 'piscada' && snapT && snapT.level === 'items') { toast('Voltou'); return restart(); }
    if (scr === 'cats' || scr === 'casa' || scr === 'grp') { scr = 'board'; return restart(); }
    if (scr === 'phr') { scr = 'cats'; return restart(); }
    if (text) { setText(text.slice(0, -1)); toast('Apagou a última letra'); }
    restart();
  }
  function onHold() {
    holdFired = true; clearTimeout(pend); pend = null; evt('Olhos fechados longos');
    if (scr === 'paused') resume();
    else if (scr === 'yesno') hideYesNo();
    else if (isGrid()) pause();
  }

  // ================= olhar para os lados =================
  let cand = [], gzDir = 'c', gzSince = 0, gzArmed = true, keyDir = null, camDir = 'c';
  function classify(h, v) {
    const c = S.gazeCal; if (!c) return 'c';
    let best = 'c', bd = Infinity;
    for (const k of ['c', 'l', 'r', 'u']) { if (!c[k]) continue; const d = (h - c[k][0]) ** 2 + (v - c[k][1]) ** 2; if (d < bd) { bd = d; best = k; } }
    return best;
  }
  function gzStart() {
    cand = rows.map(r => r.items.length === 1 ? { t: r.items[0].t, it: r.items[0] } : { t: r.items.map(i => i.t).join(' '), kids: r.items.map(i => ({ t: i.t, it: i })) });
    renderSides();
  }
  const halves = () => { const n = Math.ceil(cand.length / 2); return [cand.slice(0, n), cand.slice(n)]; };
  function renderSides() {
    const [L, Rt] = halves();
    const many = arr => arr.length > 6 ? 'many' : '';
    const panel = (arr, s) => `<div class="side" data-s="${s}"><div class="arrow">${s === 'l' ? ic('back') + ' olhe para este lado' : 'olhe para este lado ' + ic('back').replace('<svg', '<svg style="transform:scaleX(-1)"')}</div><div class="chips">${arr.map(e => `<span class="chip ${e.kids ? 'grp' : ''} ${many(arr)}">${esc(e.t)}</span>`).join('')}</div><div class="bar"><i></i></div></div>`;
    $('#board').style.gridTemplateRows = '1fr';
    $('#board').innerHTML = `<div class="sideWrap"><div class="sides">${panel(L, 'l')}${Rt.length ? panel(Rt, 'r') : '<div class="side empty"></div>'}</div><div class="upHint">${S.gazeCal ? 'Olhe para cima para voltar ao começo' : 'Este modo ainda não foi calibrado — toque em Calibrar · para testar, use as setas do teclado'}</div></div>`;
  }
  function gzPick(side) {
    const [L, Rt] = halves(); const ch = side === 'l' ? L : Rt;
    if (!ch.length) return;
    R.beep(side === 'l' ? 700 : 880);
    if (ch.length === 1) {
      const e = ch[0];
      if (e.kids) { cand = e.kids; if (cand.length === 1) return doItem(cand[0].it); return renderSides(); }
      return doItem(e.it);
    }
    cand = ch; renderSides();
  }
  function paintGaze(d, p) {
    if (scr === 'yesno') {
      const s = $('#ynSim'), n = $('#ynNao');
      s.classList.toggle('on', d === 'l'); n.classList.toggle('on', d === 'r');
      s.style.setProperty('--p', d === 'l' ? p : 0); n.style.setProperty('--p', d === 'r' ? p : 0);
      return;
    }
    for (const el of $$('.side[data-s]')) { const on = el.dataset.s === d; el.classList.toggle('on', on); el.querySelector('.bar i').style.width = (on ? p * 100 : 0) + '%'; }
    const u = $('.upHint'); if (u) u.classList.toggle('on', d === 'u');
  }
  function gazeTick(now) {
    const d = keyDir || camDir;
    if (d !== gzDir) { gzDir = d; gzSince = now; if (d === 'c') gzArmed = true; }
    if (d === 'c' || !gzArmed) { paintGaze(d, 0); return; }
    const p = Math.min(1, (now - gzSince) / S.gazeDwell); paintGaze(d, p);
    if (p >= 1) {
      gzArmed = false; R.stat('sel');
      if (scr === 'yesno') { if (d === 'l') yn(true); else if (d === 'r') yn(false); else hideYesNo(); return; }
      if (d === 'u') { R.stat('volta'); R.beep(440); restart(); } else gzPick(d);
    }
  }

  // ================= apontar com os olhos (ponteiro pela câmera) =================
  // Quatro camadas contra a tremedeira da webcam:
  // 1) mediana dos últimos quadros  2) filtro One Euro (parado = muito suave, movimento = responde)
  // 3) trava de fixação (olhar parado = círculo parado)  4) botões "grudentos" (só troca ao sair de verdade)
  let ptrPos = null, aim = null, ptrCool = 0, dwellAcc = 0, lastPT = 0, fireAt = null;
  let pfBuf = [], rawHist = [], euro = null, lockPt = null, outSince = 0, moving = false, slowSince = 0;
  const stab = () => Math.max(1, Math.min(10, +S.ptrStab || 6)); // 1 = rápido · 10 = muito estável
  function makeEuro() {
    const s = stab(), minCut = 1.6 - 0.13 * (s - 1), beta = 1.2 - 0.08 * (s - 1), dCut = 1;
    let x = null, dx = [0, 0], t = 0;
    const alpha = (cut, dt) => 1 / (1 + 1 / (2 * Math.PI * cut * dt));
    const f = (p, now) => {
      if (!x) { x = [...p]; t = now; return x; }
      const dt = Math.max(0.001, (now - t) / 1000); t = now;
      const ad = alpha(dCut, dt);
      dx = [dx[0] + ad * ((p[0] - x[0]) / dt - dx[0]), dx[1] + ad * ((p[1] - x[1]) / dt - dx[1])];
      const a = alpha(minCut + beta * Math.hypot(dx[0], dx[1]), dt);
      x = [x[0] + a * (p[0] - x[0]), x[1] + a * (p[1] - x[1])];
      return x;
    };
    f.speed = () => Math.hypot(dx[0], dx[1]);
    return f;
  }
  R.resetPtr = () => { ptrPos = null; pfBuf = []; rawHist = []; euro = null; lockPt = null; moving = false; };
  const median = arr => arr[0].map((_, i) => R.median(arr.map(v => v[i])));
  function ptrFeed(f) {
    if (S.access !== 'camcursor' || !R.ptr.ready()) return;
    if (!f.face || !f.pf || closed || f.blink > Math.min(0.35, S.thr * 0.8)) return; // congela durante piscadas
    const now = performance.now();
    pfBuf.push(f.pf); const n = 2 + Math.round(stab() / 3); while (pfBuf.length > n) pfBuf.shift();
    const raw = R.ptr.predict(median(pfBuf)); if (!raw) return;
    rawHist.push({ t: now, p: raw }); while (rawHist.length && now - rawHist[0].t > 700) rawHist.shift();
    const g = +S.ptrGain || 1;
    const p = [0.5 + (raw[0] - 0.5) * g, 0.5 + (raw[1] - 0.5) * g];
    if (!euro) euro = makeEuro();
    const fp = euro(p, now);
    // trava de fixação
    const R0 = 0.012 + 0.005 * stab();
    if (!lockPt) lockPt = [...fp];
    const d = Math.hypot(fp[0] - lockPt[0], fp[1] - lockPt[1]);
    if (moving) {
      lockPt = [...fp];
      if (euro.speed() < 0.12) { if (!slowSince) slowSince = now; if (now - slowSince > 150) moving = false; } else slowSince = 0;
    } else if (d > R0) {
      if (!outSince) outSince = now;
      if (now - outSince > 90) { moving = true; slowSince = 0; lockPt = [...fp]; }
    } else outSince = 0;
    ptrPos = lockPt;
  }
  function aimAt(x, y) {
    // botão "grudento": continua no mesmo enquanto o círculo estiver perto dele
    if (aim && aim.isConnected) {
      const r = aim.getBoundingClientRect(), m = Math.min(r.width, r.height) * 0.3;
      if (x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m) return aim;
    }
    const el = document.elementFromPoint(x, y); const t = el && el.closest('#board .cell, #yesno .yn');
    if (t) return t;
    let best = null, bd = Infinity; // ímã: o botão mais próximo, se estiver perto
    for (const c of $$(scr === 'yesno' ? '#yesno .yn' : '#board .cell')) {
      const r = c.getBoundingClientRect();
      const dd = Math.hypot(Math.max(r.left, Math.min(x, r.right)) - x, Math.max(r.top, Math.min(y, r.bottom)) - y);
      if (dd < bd) { bd = dd; best = c; }
    }
    return bd < innerWidth * 0.07 ? best : null;
  }
  function clearAim() { if (aim) { aim.classList.remove('aim'); aim.style.setProperty('--p', 0); } aim = null; dwellAcc = 0; }
  function learnFrom(el) { // auto-ajuste: ao escolher um botão, ela estava olhando para ele — corrige um pouco o desvio
    if (S.ptrLearn !== '1' || !el || !rawHist.length) return;
    const now = performance.now(), h = rawHist.filter(r => now - r.t < 450); if (h.length < 5) return;
    const r = el.getBoundingClientRect(), g = +S.ptrGain || 1;
    const tx = 0.5 + ((r.left + r.width / 2) / innerWidth - 0.5) / g, ty = 0.5 + ((r.top + r.height / 2) / innerHeight - 0.5) / g;
    const mx = h.reduce((a, v) => a + v.p[0], 0) / h.length, my = h.reduce((a, v) => a + v.p[1], 0) / h.length;
    const dx = tx - mx, dy = ty - my;
    if (Math.hypot(dx, dy) < 0.2) R.ptr.nudge(dx * 0.15, dy * 0.15);
  }
  function ptrTick(now) {
    const dt = Math.min(100, now - (lastPT || now)); lastPT = now;
    const el = $('#ptr'), live = isGrid() || scr === 'yesno';
    const on = S.access === 'camcursor' && live && !!ptrPos;
    el.classList.toggle('hidden', !on || S.ptrShow === '0');
    if (!on) { if (aim) clearAim(); return; }
    const x = Math.max(0, Math.min(1, ptrPos[0])) * innerWidth, y = Math.max(0, Math.min(1, ptrPos[1])) * innerHeight;
    el.style.transform = `translate(${x}px,${y}px)`;
    el.classList.toggle('off', closed);
    if (now < ptrCool || closed) return;
    const t = aimAt(x, y);
    if (t !== aim) { clearAim(); aim = t; if (aim) aim.classList.add('aim'); }
    if (!aim || S.ptrSelect !== 'tempo') return;
    // depois de uma escolha, o botão que surgir no mesmo lugar só conta se ela continuar olhando bem mais tempo
    // (evita escolher em sequência sem querer)
    let need = +S.dwellMs;
    if (fireAt) {
      if (Math.hypot(x - fireAt.x, y - fireAt.y) > innerWidth * 0.06) fireAt = null; else need *= 2;
    }
    dwellAcc += dt;
    const p = Math.min(1, dwellAcc / need); aim.style.setProperty('--p', p);
    if (p >= 1) { const a = aim; learnFrom(a); clearAim(); fireAt = { x, y }; ptrCool = now + 600; R.beep(990); a.click(); }
  }

  // ================= mouse / rastreador externo =================
  let px = -1, py = -1, dwEl = null, dwSince = 0, dwFired = null;
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; });
  function cursorTick(now) {
    if (px < 0) return;
    if (dwFired) { if (Math.hypot(px - dwFired.x, py - dwFired.y) < 40) return; dwFired = null; }
    const el = document.elementFromPoint(px, py); const t = el && el.closest('#board .cell, #yesno .yn');
    if (t !== dwEl) { if (dwEl) dwEl.style.setProperty('--p', 0); dwEl = t; dwSince = now; }
    if (!t) return;
    const p = Math.min(1, (now - dwSince) / S.dwellMs); t.style.setProperty('--p', p);
    if (p >= 1) { dwFired = { x: px, y: py }; t.style.setProperty('--p', 0); dwEl = null; t.click(); }
  }

  // ================= quadros da câmera =================
  let sampler = null, lastFrame = null, faceGoneSince = 0;
  R.onFrame = f => {
    lastFrame = f;
    if (sampler) sampler.push(Object.assign({ t: performance.now() }, f));
    $('#meterFill').style.width = Math.round(f.blink * 100) + '%';
    $('#meterFill').classList.toggle('closed', f.blink >= S.thr);
    if (f.face) faceGoneSince = 0; else if (!faceGoneSince) faceGoneSince = performance.now();
    if (scr === 'calib' || scr === 'pos') return;
    if (!f.face) { camDir = 'c'; if (closed && src === 'cam') eyeOpen(true); return; }
    if (!closed && f.blink >= S.thr) eyeClose('cam');
    else if (closed && src === 'cam' && f.blink < S.thr - 0.08) eyeOpen();
    camDir = closed ? 'c' : classify(f.h, f.v);
    ptrFeed(f);
  };

  // ================= laço principal =================
  let lastT = performance.now(), activeMs = 0, minuteMs = 0;
  (function tick() {
    const now = performance.now(), dt = Math.min(1000, now - lastT); lastT = now;
    if (closed && !holdFired) { const p = (now - closeT) / S.holdMs; $('#holdFill').style.width = Math.min(100, p * 100) + '%'; if (p >= 1) onHold(); }
    const live = isGrid() || scr === 'yesno';
    if (live && S.access === 'olhar') gazeTick(now);
    if (S.access === 'camcursor') ptrTick(now); else $('#ptr').classList.add('hidden');
    if (live && S.access === 'cursor') cursorTick(now);
    show('#faceAlert', !!(R.camOn && S.faceAlert === '1' && live && faceGoneSince && now - faceGoneSince > 15000));
    if (isGrid() && !document.hidden) {
      activeMs += dt; minuteMs += dt;
      if (minuteMs >= 60000) { minuteMs -= 60000; R.stat('min'); }
      if (+S.restMin > 0 && activeMs >= S.restMin * 60000) {
        activeMs = 0; R.speak('Que tal descansar os olhos um pouquinho?');
        toast('Hora de descansar os olhos. Feche os olhos por alguns segundos para pausar.', 7000);
      }
    }
    requestAnimationFrame(tick);
  })();

  // ================= IA =================
  async function askAI() {
    if (!S.aiKey) { toast('Para usar a IA, coloque a chave da API em Ajustes.'); return; }
    if (!text.trim() && !R.question) { toast('Escreva algumas letras primeiro.'); return; }
    toast('Pensando…', 10000);
    try {
      const r = text.trim() ? await R.ai.complete(text.trim()) : await R.ai.answers(R.question);
      aiSug = r; toast(r.length ? 'Sugestões da IA na 2ª linha' : 'A IA não sugeriu nada');
    } catch (e) { toast('IA: ' + e.message, 6000); R.log('IA: ' + e.message); }
    restart();
  }
  R.onHeard = async q => {
    setQuestion(q);
    if (S.aiKey && S.aiAuto === '1') {
      toast('Pensando em respostas…', 10000);
      try { aiSug = await R.ai.answers(q); toast('Respostas sugeridas na 2ª linha'); restart(); }
      catch (e) { toast('IA: ' + e.message, 6000); R.log('IA: ' + e.message); }
    }
  };

  // ================= posicionar a câmera =================
  let posT = null;
  const lumC = document.createElement('canvas'); lumC.width = 32; lumC.height = 18;
  async function openPos() {
    show('#modes', false); show('#cfg', false);
    if (!R.camOn && !await R.startCam()) return;
    clearTimeout(timer); scr = scr === 'idle' ? 'idle' : 'pos'; show('#start', false); show('#pos', true);
    const v = $('#posVideo'); v.srcObject = R.getStream(); v.play().catch(() => {});
    clearInterval(posT); posT = setInterval(posUpdate, 400); posUpdate();
  }
  function closePos(go) { clearInterval(posT); show('#pos', false); scr = 'board'; if (go) calibFor(S.access); else restart(); }
  function posUpdate() {
    const f = lastFrame || {}, items = [];
    items.push([!!f.face, f.face ? 'Rosto encontrado' : 'Rosto não encontrado — vire a câmera para ela']);
    if (f.face) {
      const iod = f.iod || 0;
      items.push([iod >= 0.07 && iod <= 0.3, iod < 0.07 ? 'Rosto pequeno: aproxime a câmera (ideal 50 a 80 cm)' : iod > 0.3 ? 'Muito perto: afaste um pouco' : 'Distância boa']);
      const ok = Math.abs((f.cx ?? 0.5) - 0.5) < 0.2 && Math.abs((f.cy ?? 0.5) - 0.45) < 0.25;
      items.push([ok, ok ? 'Rosto centralizado' : 'Centralize o rosto no oval']);
    }
    try {
      const g = lumC.getContext('2d', { willReadFrequently: true }); g.drawImage($('#cam'), 0, 0, 32, 18);
      const d = g.getImageData(0, 0, 32, 18).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
      const lum = s / (d.length / 4);
      items.push([lum >= 70 && lum <= 210, lum < 70 ? 'Pouca luz: acenda uma luz suave de frente para o rosto' : lum > 210 ? 'Luz forte demais ou janela atrás dela' : 'Iluminação boa']);
    } catch (e) {}
    $('#posChecks').innerHTML = items.map(([ok, t]) => `<li class="${ok ? 'ok' : ''}">${esc(t)}</li>`).join('');
  }
  $('#posNext').onclick = () => closePos(true); $('#posClose').onclick = () => closePos(false);

  // ================= calibrações =================
  let calAbort = false;
  const calShow = (t, sub = '') => { $('#calTxt').textContent = t; $('#calSub').textContent = sub; };
  async function cwait(ms) { await R.sleep(ms); if (calAbort) throw new Error('cancel'); }
  async function sample(ms) { sampler = []; await cwait(ms); const s = sampler; sampler = null; return s; }
  async function calibStart(gz) {
    show('#cfg', false); show('#modes', false);
    if (!R.camOn) { toast('Ligando a câmera…'); if (!await R.startCam()) return false; }
    scr = 'calib'; clearTimeout(timer); calAbort = false; show('#start', false); show('#calib', true);
    $('#calib').classList.toggle('gz', !!gz);
    return true;
  }
  function calibEnd() { sampler = null; show('#calib', false); $('#calDot').style.display = 'none'; scr = 'board'; modeLabel(); restart(); }
  $('#calStop').onclick = () => { calAbort = true; };
  const dotAt = (x, y, shrink) => { const d = $('#calDot'); d.style.display = 'block'; d.style.left = x + 'vw'; d.style.top = y + 'vh'; d.classList.remove('shrink'); if (shrink) { void d.offsetWidth; d.classList.add('shrink'); } };

  async function calibBlink() {
    if (!await calibStart(false)) return;
    try {
      calShow('Olhe para a tela com os olhos abertos', 'Medindo os olhos abertos…');
      R.speak('Olhe para a tela, com os olhos abertos.'); await cwait(2500);
      const base = (await sample(2500)).filter(f => f.face).map(f => f.blink);
      if (base.length < 10) throw new Error('rosto');
      const b0 = R.median(base), peaks = [], durs = [];
      R.speak('Agora pisque devagar, como você faz para dizer sim, sempre que ouvir o sinal.'); await cwait(4500);
      for (let i = 0; i < 5; i++) {
        calShow('Pisque devagar quando ouvir o sinal', `${i + 1} de 5`);
        await cwait(1300); R.beep(990, 0.15, 0.3);
        const s = (await sample(2300)).filter(f => f.face);
        if (!s.length) continue;
        const pk = Math.max(...s.map(f => f.blink));
        if (pk - b0 < 0.12) continue;
        const mid = b0 + (pk - b0) / 2, above = s.filter(f => f.blink >= mid);
        peaks.push(pk); durs.push(above.length ? above[above.length - 1].t - above[0].t : 0);
      }
      if (peaks.length < 3) {
        calShow('Não consegui ver as piscadas', 'Confira a luz no rosto e a posição da câmera e tente de novo.');
        R.speak('Não consegui ver as piscadas. Vamos tentar de novo depois.'); await cwait(4500); return calibEnd();
      }
      const pk = R.median(peaks);
      S.thr = Math.round(Math.min(0.9, Math.max(0.15, b0 + (pk - b0) * 0.5)) * 100) / 100;
      S.minBlink = Math.round(Math.min(900, Math.max(250, R.median(durs) * 0.6)) / 25) * 25;
      R.save();
      calShow('Pronto!', `Limite do olho: ${S.thr} · piscada mínima: ${S.minBlink} ms (${peaks.length} de 5 piscadas vistas)`);
      R.speak('Pronto, calibrado.'); await cwait(3500);
    } catch (e) {
      if (e.message === 'rosto') { calShow('Não encontrei o rosto', 'Use "Posicionar a câmera" para acertar a posição.'); await R.sleep(4000); }
    }
    calibEnd();
  }

  async function calibGaze() {
    if (!await calibStart(true)) return;
    const pts = { c: [50, 50, 'no meio'], l: [6, 50, 'na esquerda'], r: [94, 50, 'na direita'], u: [50, 7, 'em cima'] };
    const cal = {};
    try {
      calShow('Siga a bolinha amarela com os olhos', 'Sem mexer a cabeça, se puder');
      R.speak('Siga a bolinha amarela só com os olhos.'); await cwait(3000);
      for (const k of ['c', 'l', 'r', 'u']) {
        const [x, y, lab] = pts[k];
        dotAt(x, y, true); calShow('Olhe para a bolinha', lab); R.speak('Olhe para a bolinha ' + lab); await cwait(2000);
        const s = (await sample(1500)).filter(f => f.face && f.blink < S.thr);
        if (s.length < 8) throw new Error('rosto');
        cal[k] = [s.reduce((a, f) => a + f.h, 0) / s.length, s.reduce((a, f) => a + f.v, 0) / s.length];
      }
      $('#calDot').style.display = 'none';
      const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      const sep = Math.min(dist(cal.l, cal.c), dist(cal.r, cal.c), dist(cal.u, cal.c));
      S.gazeCal = cal; R.save();
      if (sep < 0.08) calShow('Calibrado, mas com pouca diferença entre os lados', 'Aproxime a câmera ou peça para ela olhar bem para as pontas da tela.');
      else calShow('Pronto!', S.access === 'olhar' ? 'Ela já pode usar: olhar para um lado por um segundo escolhe aquela metade.' : 'Para usar, toque no botão amarelo de modo no topo e escolha "Olhar para um lado".');
      R.speak('Pronto.'); await cwait(4500);
    } catch (e) {
      if (e.message === 'rosto') { calShow('Não encontrei o rosto (ou os olhos estavam fechados)', 'Ajuste a câmera e tente de novo.'); await R.sleep(4000); }
    }
    calibEnd();
  }

  async function calibPtr() {
    if (!await calibStart(true)) return;
    const pts = [[50, 50], [8, 10], [50, 10], [92, 10], [92, 50], [92, 90], [50, 90], [8, 90], [8, 50], [29, 30], [71, 30], [29, 70], [71, 70]];
    const samples = [], ok = f => f.face && f.pf && f.blink < Math.min(0.35, S.thr * 0.8);
    // descarta as amostras mais distantes da mediana de cada ponto (olhar escapando, piscadela)
    const clean = arr => {
      if (arr.length < 6) return arr;
      const med = arr[0].map((_, i) => R.median(arr.map(v => v[i])));
      const dist = v => Math.hypot(...v.map((x, i) => x - med[i]));
      return [...arr].sort((u, v) => dist(u) - dist(v)).slice(0, Math.ceil(arr.length * 0.7));
    };
    try {
      calShow('Olhe para cada bolinha amarela', 'Fique olhando até ela diminuir. Tente não mexer a cabeça.');
      R.speak('Olhe para cada bolinha amarela, até ela ficar pequenininha.'); await cwait(4000);
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i]; dotAt(x, y, true); calShow('', `${i + 1} de ${pts.length}`);
        await cwait(1000);
        clean((await sample(1300)).filter(ok).map(f => f.pf)).forEach(pf => samples.push({ f: pf, x: x / 100, y: y / 100 }));
      }
      if (samples.length < 80) throw new Error('rosto');
      R.ptr.fit(samples); R.resetPtr();
      // validação em pontos novos: mede a precisão de verdade
      calShow('Agora só mais 4 bolinhas', 'para conferir a precisão'); await cwait(1200);
      const val = [[30, 22], [70, 22], [30, 78], [70, 78]]; let err = 0, nv = 0;
      for (const [x, y] of val) {
        dotAt(x, y, true); calShow('', 'conferindo…'); await cwait(1000);
        const fs = clean((await sample(1100)).filter(ok).map(f => f.pf)); if (fs.length < 5) continue;
        const pr = R.ptr.predict(fs[0].map((_, i) => R.median(fs.map(v => v[i]))));
        err += Math.hypot(pr[0] - x / 100, pr[1] - y / 100); nv++;
      }
      $('#calDot').style.display = 'none';
      const pct = nv ? Math.round(err / nv * 100) : Math.round(R.ptr.err() * 100);
      R.ptr.setValErr && R.ptr.setValErr(pct / 100);
      calShow(pct <= 10 ? 'Pronto! Boa precisão' : pct <= 16 ? 'Pronto' : 'Calibrado, mas com pouca precisão',
        `Desvio médio: cerca de ${pct}% da tela. ` + (pct > 16 ? 'Melhore a luz no rosto, aproxime a câmera e calibre de novo.' : 'Os botões "puxam" o círculo, então dá para usar. Se desviar com o tempo, use "Ajuste rápido".'));
      R.speak('Pronto.'); await cwait(5500);
    } catch (e) {
      $('#calDot').style.display = 'none';
      if (e.message === 'rosto') { calShow('Não consegui ver os olhos direito', 'Use "Posicionar a câmera", melhore a luz e tente de novo.'); await R.sleep(4500); }
    }
    calibEnd();
  }

  async function recenter() {
    if (!R.ptr.ready()) { toast('Calibre o modo "Apontar com os olhos" primeiro.'); return; }
    if (!await calibStart(true)) return;
    try {
      dotAt(50, 50, true); calShow('Olhe para a bolinha', 'Ajuste rápido'); R.speak('Olhe para a bolinha.'); await cwait(1400);
      const s = (await sample(1200)).filter(f => f.face && f.pf && f.blink < 0.35).map(f => R.ptr.predict(f.pf));
      if (s.length < 10) throw new Error('rosto');
      const mx = s.reduce((a, p) => a + p[0], 0) / s.length, my = s.reduce((a, p) => a + p[1], 0) / s.length;
      R.ptr.nudge(0.5 - mx, 0.5 - my); R.resetPtr(); calShow('Ajustado', ''); await cwait(1000);
    } catch (e) {}
    calibEnd();
  }

  // ================= ajustes =================
  const voiceOpts = () => [['', 'Automática (português)'], ...R.voices().map(v => [v.name, v.name + ' (' + v.lang + ')'])];
  const F = [
    { h: 'Perfil' },
    { k: 'nome', t: 'Nome dela', type: 'text' },
    { k: 'sobre', t: 'Sobre ela (ajuda a IA a acertar)', n: 'Nomes da família e cuidadores, gostos, rotina, jeito de falar. É enviado para a IA junto com o que ela escreve.', type: 'textarea', wide: 1 },
    { h: 'Tela inicial', n: 'A dedicatória aparece na abertura do app, antes de começar.' },
    { k: 'dedPara', t: 'Para quem', type: 'text' },
    { k: 'dedTexto', t: 'Dedicatória', n: 'Cada linha vira um parágrafo.', type: 'textarea', wide: 1 },
    { k: 'dedAssin', t: 'Assinatura', type: 'textarea', wide: 1 },
    { h: 'Aparência' },
    { k: 'theme', t: 'Tema', type: 'select', opts: [['noite', 'Noite (azul escuro)'], ['dia', 'Dia (claro)'], ['contraste', 'Alto contraste (preto e amarelo)']] },
    { k: 'textScale', t: 'Tamanho das letras', type: 'range', min: 0.7, max: 1.4, step: 0.05 },
    { h: 'Como ela escolhe' },
    { k: 'access', t: 'Modo de seleção', type: 'select', opts: Object.entries(MODES).map(([k, m]) => [k, m.t]) },
    { acts: [['Ver os modos em cartões', openModes], ['Posicionar a câmera', openPos], ['Calibrar piscada', calibBlink], ['Calibrar olhar para os lados', calibGaze], ['Calibrar apontar com os olhos', calibPtr]] },
    { h: 'Piscada', n: 'Na barra do topo: o traço vermelho é o limite do olho fechado. A calibração ajusta isso sozinha.' },
    { k: 'thr', t: 'Limite do olho fechado', n: 'Baixe se as piscadas não são vistas; suba se dispara sozinho.', type: 'range', min: 0.15, max: 0.9, step: 0.01 },
    { k: 'minBlink', t: 'Duração mínima da piscada (ms)', n: 'Piscadas naturais duram ~150 ms e são ignoradas.', type: 'range', min: 150, max: 1200, step: 25 },
    { k: 'dblWin', t: 'Janela da 2ª piscada (ms)', n: 'Tempo para a segunda piscada contar como "não/voltar".', type: 'range', min: 400, max: 2000, step: 50 },
    { k: 'holdMs', t: 'Olhos fechados para pausar (ms)', type: 'range', min: 1500, max: 8000, step: 250 },
    { k: 'eye', t: 'Qual olho usar', type: 'select', opts: [['media', 'Os dois (média)'], ['qualquer', 'O que fechar mais (se um olho for mais fraco)']] },
    { h: 'Varredura', show: () => S.access === 'piscada' },
    { k: 'scanMs', t: 'Tempo em cada linha/letra (ms)', type: 'range', min: 600, max: 4000, step: 100 },
    { k: 'firstExtra', t: 'Tempo extra no primeiro item (ms)', type: 'range', min: 0, max: 3000, step: 100 },
    { k: 'tick', t: 'Som a cada passo', type: 'select', opts: [['0', 'Desligado'], ['1', 'Ligado']] },
    { h: 'Olhar para os lados', show: () => S.access === 'olhar' },
    { k: 'gazeDwell', t: 'Tempo olhando para um lado para escolher (ms)', type: 'range', min: 400, max: 3000, step: 50 },
    { h: 'Apontar', show: () => pointing() },
    { k: 'ptrSelect', t: 'Como escolher o botão apontado', type: 'select', opts: [['tempo', 'Parar o olhar no botão'], ['piscada', 'Olhar e piscar uma vez']], show: () => S.access === 'camcursor' },
    { k: 'dwellMs', t: 'Tempo parado sobre o botão para escolher (ms)', n: 'Se escolhe sem querer, aumente. A barra amarela enche dentro do botão.', type: 'range', min: 400, max: 3000, step: 50 },
    { k: 'ptrStab', t: 'Estabilidade do círculo', n: '1 = rápido e solto · 10 = bem firme. Se ele treme ou corre demais, aumente.', type: 'range', min: 1, max: 10, step: 1, show: () => S.access === 'camcursor' },
    { k: 'ptrGain', t: 'Alcance do olhar', n: 'Menor que 1 = o círculo anda menos para o mesmo movimento do olho (mais calmo). Maior que 1 = alcança as bordas com menos esforço.', type: 'range', min: 0.6, max: 1.4, step: 0.05, show: () => S.access === 'camcursor' },
    { k: 'ptrShow', t: 'Mostrar o círculo', n: 'Sem o círculo, só o botão apontado fica destacado — muita gente acha menos cansativo.', type: 'select', opts: [['1', 'Sim'], ['0', 'Não, só destacar o botão']], show: () => S.access === 'camcursor' },
    { k: 'ptrLearn', t: 'Auto-ajuste com o uso', n: 'A cada escolha, o app corrige um pouquinho o desvio do círculo.', type: 'select', opts: [['1', 'Ligado'], ['0', 'Desligado']], show: () => S.access === 'camcursor' },
    { k: 'bigKeys', t: 'Letras em grupos grandes', n: 'Primeiro escolhe o grupo, depois a letra: botões maiores, mais fácil de acertar.', type: 'select', opts: [['1', 'Sim (recomendado)'], ['0', 'Não, todas as letras na tela']] },
    { acts: [['Ajuste rápido do ponteiro', recenter]], show: () => S.access === 'camcursor' },
    { h: 'Teclado' },
    { k: 'layout', t: 'Disposição das letras', type: 'select', opts: [['freq', 'Por frequência (mais rápido)'], ['alfa', 'Alfabética'], ['custom', 'Personalizada (igual à prancheta dela)']] },
    { k: 'rowsTxt', t: 'Letras personalizadas', n: 'Uma fileira por linha, itens separados por espaço. Ex.: A B C D E', type: 'textarea', wide: 1, show: () => S.layout === 'custom' },
    { h: 'Câmera' },
    { k: 'camId', t: 'Qual câmera usar', type: 'select', opts: [['', 'Padrão do sistema']] },
    { k: 'showVideo', t: 'Mostrar câmera no canto', type: 'select', opts: [['1', 'Sim'], ['0', 'Não']] },
    { k: 'faceAlert', t: 'Avisar quando o rosto sumir por 15 s', type: 'select', opts: [['1', 'Sim'], ['0', 'Não']] },
    { h: 'Frases rápidas', n: 'Uma frase por linha. Uma linha começando com <code>#</code> cria uma categoria. A categoria "Já falei" aparece sozinha com o histórico.' },
    { k: 'phrasesTxt', t: 'Frases', type: 'textarea', wide: 1 },
    { h: 'Voz' },
    { k: 'voice', t: 'Voz do sistema', type: 'select', opts: voiceOpts },
    { k: 'rate', t: 'Velocidade da fala', type: 'range', min: 0.6, max: 1.4, step: 0.05 },
    { k: 'elKey', t: 'Chave da API ElevenLabs (opcional)', n: 'Para falar com a voz clonada dela.', type: 'password' },
    { k: 'elVoice', t: 'ID da voz ElevenLabs', type: 'text' },
    { acts: [['Testar voz', () => { R.audioInit(); R.speak('Olá, esta é a minha voz.'); }]] },
    { h: 'Inteligência artificial', n: 'Com a chave da API do Claude aparece o botão IA (ela digita só as iniciais e a IA completa) e o "Ouvir pergunta" sugere respostas.' },
    { k: 'aiKey', t: 'Chave da API do Claude', type: 'password' },
    { k: 'aiModel', t: 'Modelo', n: 'claude-haiku-5-5 é rápido e barato; claude-sonnet-5-5 acerta mais.', type: 'text' },
    { k: 'aiAuto', t: 'Sugerir respostas ao ouvir uma pergunta', type: 'select', opts: [['1', 'Sim'], ['0', 'Não']] },
    { acts: [['Testar IA', async () => { toast('Testando…', 8000); try { const r = await R.ai.test(); toast('IA funcionando: ' + r.join(' · '), 6000); } catch (e) { toast('IA: ' + e.message, 7000); } }]] },
    { h: 'Avisos no celular', n: 'Gratuito: instale o app <b>ntfy</b> no celular de quem cuida, toque em "+" e assine o mesmo nome de tópico daqui. Use um nome difícil de adivinhar.' },
    { k: 'ntfyCall', t: 'Tópico para o CHAMAR (cuidadores)', n: 'Ex.: relma-chamar-' + Math.random().toString(36).slice(2, 8), type: 'text' },
    { k: 'ntfyFam', t: 'Tópico para o ENVIAR (família)', n: 'Opcional. Se vazio, usa o mesmo do CHAMAR.', type: 'text' },
    { acts: [['Testar aviso', async () => { const ok = await R.notify(S.ntfyCall, 'Teste do app da ' + S.nome, false); toast(ok ? 'Aviso enviado — confira o celular' : 'Falhou: confira o tópico e a internet', 5000); }]] },
    { h: 'Casa', n: 'Botões que chamam webhooks (Alexa com Voice Monkey, IFTTT, Home Assistant). Uma linha por botão: <code>Rótulo | endereço</code> ou <code>Rótulo | POST endereço</code>.' },
    { k: 'homeTxt', t: 'Botões da casa', type: 'textarea', wide: 1 },
    { h: 'Saúde dos olhos' },
    { k: 'restMin', t: 'Lembrar de descansar a cada (minutos, 0 = nunca)', type: 'range', min: 0, max: 60, step: 5 },
    { h: 'Estatísticas', n: '"Voltas" são as vezes que ela precisou desfazer: muitas voltas indicam que está rápido demais ou que a seleção está errando.' },
    { html: statsTable },
    { h: 'Cópias de segurança', n: 'O app guarda sozinho uma cópia dos ajustes por dia (os últimos 7 dias). Se algo for alterado sem querer, restaure aqui.' },
    { html: backupList },
    { h: 'Dados e diagnóstico' },
    { acts: [['Exportar ajustes', exportar], ['Importar ajustes', () => $('#importFile').click()], ['Copiar diagnóstico', copiarDiag], ['Esquecer palavras aprendidas', () => { R.words.forget(); toast('Palavras esquecidas'); }], ['Apagar histórico', () => { R.hist = []; R.store.set('relma_hist', []); toast('Histórico apagado'); }], ['Restaurar padrões', restaurar]] }
  ];

  function backupList() {
    const b = R.backups();
    if (!b.length) return '<p class="note">A primeira cópia será feita hoje.</p>';
    return '<div class="acts">' + b.map((x, i) => `<button data-bk="${i}">Restaurar ${esc(x.d.split('-').reverse().join('/'))}</button>`).join('') + '</div>';
  }
  function statsTable() {
    const ds = Object.keys(R.stats).sort().reverse().slice(0, 7);
    if (!ds.length) return '<p class="note">Ainda sem uso registrado.</p>';
    return '<table><tr><th>Dia</th><th>Seleções</th><th>Voltas</th><th>Letras</th><th>Falas</th><th>Minutos</th><th>Letras/min</th></tr>' + ds.map(d => {
      const o = R.stats[d]; return `<tr><td>${esc(d.split('-').reverse().join('/'))}</td><td>${o.sel | 0}</td><td>${o.volta | 0}</td><td>${o.letras | 0}</td><td>${o.falas | 0}</td><td>${o.min | 0}</td><td>${o.min ? ((o.letras | 0) / o.min).toFixed(1) : '—'}</td></tr>`;
    }).join('') + '</table>';
  }
  function exportar() {
    const data = { app: 'relma', versao: 4, cfg: S, palavras: R.store.get('oqf_words', {}), hist: R.hist, ponteiro: R.store.get('relma_ptr', null) };
    R.download('relma-ajustes.json', JSON.stringify(data, null, 2), 'application/json');
    toast('relma-ajustes.json salvo em Downloads (contém as chaves de API — guarde com cuidado)', 6000);
  }
  async function copiarDiag() {
    try { await navigator.clipboard.writeText(R.diag()); toast('Diagnóstico copiado — cole na conversa com o Claude'); }
    catch (e) { R.download('relma-diagnostico.txt', R.diag()); toast('Diagnóstico salvo em Downloads'); }
  }
  $('#importFile').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (d.cfg) { Object.assign(S, d.cfg); R.save(); }
      if (d.palavras) R.store.set('oqf_words', d.palavras);
      if (d.hist) { R.hist = d.hist; R.store.set('relma_hist', d.hist); }
      if (d.ponteiro) R.store.set('relma_ptr', d.ponteiro);
      toast('Ajustes importados — recarregando'); setTimeout(() => location.reload(), 900);
    } catch (err) { toast('Arquivo inválido'); }
    e.target.value = '';
  });
  function restaurar() {
    const keep = ['nome', 'sobre', 'elKey', 'elVoice', 'aiKey', 'aiModel', 'ntfyCall', 'ntfyFam', 'homeTxt', 'camId', 'phrasesTxt', 'gazeCal', 'rowsTxt', 'access', 'theme'];
    const k = {}; keep.forEach(x => { k[x] = S[x]; });
    Object.keys(S).forEach(x => delete S[x]); Object.assign(S, R.DEF, k); R.save();
    applyLook(); toast('Ajustes de piscada, varredura e voz restaurados'); openCfg();
  }

  let actsMap = {};
  const fmt = v => (typeof v === 'number' && v % 1 !== 0) ? v.toFixed(2) : v;
  function field(f, i) {
    const v = S[f.k] ?? ''; let inp;
    if (f.type === 'range') inp = `<div class="rng"><input type="range" data-k="${f.k}" min="${f.min}" max="${f.max}" step="${f.step}" value="${esc(v)}"><output data-o="${f.k}">${esc(fmt(v))}</output></div>`;
    else if (f.type === 'select') inp = `<select data-k="${f.k}">${(typeof f.opts === 'function' ? f.opts() : f.opts).map(([a, b]) => `<option value="${esc(a)}"${String(a) === String(v) ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
    else if (f.type === 'textarea') inp = `<textarea data-k="${f.k}">${esc(v)}</textarea>`;
    else inp = `<input type="${f.type}" data-k="${f.k}" value="${esc(v)}" autocomplete="off" spellcheck="false">`;
    return `<div class="f ${f.wide ? 'wide' : ''}" data-fi="${i}"><div class="lab"><b>${esc(f.t)}</b>${f.n ? `<span>${f.n}</span>` : ''}</div>${inp}</div>`;
  }
  function cfgHTML() {
    let html = '', open = false, ai = 0; actsMap = {};
    F.forEach((f, i) => {
      if (f.h) { if (open) html += '</div>'; html += `<div class="sec" data-i="${i}"><h3>${esc(f.h)}</h3>${f.n ? `<p class="note">${f.n}</p>` : ''}`; open = true; return; }
      if (f.acts) { html += `<div class="acts" data-fi="${i}">` + f.acts.map(([t, fn]) => { const id = 'a' + (ai++); actsMap[id] = fn; return `<button data-a="${id}">${esc(t)}</button>`; }).join('') + '</div>'; return; }
      if (f.html) { html += `<div class="f wide" data-fi="${i}">${f.html()}</div>`; return; }
      html += field(f, i);
    });
    return html + (open ? '</div>' : '');
  }
  function updVis() {
    for (const s of $$('#cfg .sec')) { const f = F[+s.dataset.i]; s.classList.toggle('hidden', !!(f.show && !f.show())); }
    for (const el of $$('#cfg [data-fi]')) { const f = F[+el.dataset.fi]; el.classList.toggle('hidden', !!(f.show && !f.show())); }
  }
  function openCfg() { clearTimeout(timer); show('#modes', false); $('#cfgBody').innerHTML = cfgHTML(); updVis(); show('#cfg', true); R.fillCams(); }
  function closeCfg() { show('#cfg', false); modeLabel(); if (scr === 'idle') return; if (!isGrid()) scr = 'board'; restart(); }
  $('#cfgBody').addEventListener('click', e => {
    const b = e.target.closest('button[data-a]'); if (b && actsMap[b.dataset.a]) actsMap[b.dataset.a]();
    const k = e.target.closest('button[data-bk]'); if (k && R.restoreBackup(+k.dataset.bk)) { toast('Cópia restaurada — recarregando'); setTimeout(() => location.reload(), 900); }
  });
  $('#cfgBody').addEventListener('input', e => {
    const k = e.target.dataset.k; if (!k) return;
    let v = e.target.value; if (e.target.type === 'range') v = +v;
    if (k === 'layout' && v === 'custom' && S.layout !== 'custom') { S.rowsTxt = (R.LAYOUTS[S.layout] || R.LAYOUTS.freq).join('\n'); const ta = $('#cfg [data-k=rowsTxt]'); if (ta) ta.value = S.rowsTxt; }
    S[k] = v; R.save();
    const o = document.querySelector(`#cfg output[data-o="${k}"]`); if (o) o.textContent = fmt(v);
    if (k === 'camId' && R.camOn) R.openStream().catch(err => toast(R.camErr(err), 6000));
    if (k === 'thr') $('#meterThr').style.left = v * 100 + '%';
    if (k === 'showVideo') R.applyVideo();
    if (k === 'theme' || k === 'textScale' || k === 'nome') applyLook();
    if (k.startsWith('ded')) fillDed();
    if (k === 'ptrStab') R.resetPtr();
    updVis();
  });
  $('#btnCfg').onclick = openCfg; $('#cfgClose').onclick = closeCfg;
  $('#cfg').addEventListener('click', e => { if (e.target.id === 'cfg') closeCfg(); });
  if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { const s = $('#cfg [data-k=voice]'); if (s && !$('#cfg').classList.contains('hidden')) { s.innerHTML = voiceOpts().map(([a, b]) => `<option value="${esc(a)}">${esc(b)}</option>`).join(''); s.value = S.voice; } };

  function applyLook() {
    document.documentElement.dataset.theme = S.theme || 'noite';
    document.documentElement.style.setProperty('--ts', S.textScale || 1);
    $('#who').textContent = S.nome && S.nome !== 'Relma' ? '· ' + S.nome : '';
    document.title = 'Relma';
  }

  // ================= teclado, mouse e botões =================
  const typing = () => !$('#cfg').classList.contains('hidden');
  const ARROWS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u' };
  addEventListener('keydown', e => {
    if (scr === 'alarm') { e.preventDefault(); return stopAlarm(); }
    if (e.key === 'Escape') { if (typing()) return closeCfg(); if (!$('#modes').classList.contains('hidden')) return closeModes(); if (scr === 'pos') return closePos(false); }
    if (typing() || scr === 'calib') return;
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) eyeClose('key'); }
    if (ARROWS[e.key]) { e.preventDefault(); keyDir = ARROWS[e.key]; }
  });
  addEventListener('keyup', e => {
    if (e.code === 'Space' && src === 'key' && !typing()) { e.preventDefault(); eyeOpen(); }
    if (ARROWS[e.key] && keyDir === ARROWS[e.key]) keyDir = null;
  });
  $('#alarm').addEventListener('click', stopAlarm);
  $('#board').addEventListener('click', e => {
    const c = e.target.closest('.cell'); if (!c) return;
    R.audioInit(); const it = rows[+c.dataset.r] && rows[+c.dataset.r].items[+c.dataset.c];
    c.classList.add('flash'); setTimeout(() => doItem(it), 150);
  });
  $('#ynSim').onclick = () => yn(true); $('#ynNao').onclick = () => yn(false); $('#ynBack').onclick = hideYesNo; $('#btnResume').onclick = resume;
  $('#btnCam').onclick = () => R.startCam();
  $('#btnMic').onclick = () => { R.audioInit(); R.listenOnce(); };
  $('#btnCal').onclick = () => calibFor(S.access);
  $('#btnRecenter').onclick = recenter;
  $('#btnFull').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) {} };
  let autoT = null;
  function begin(cam) { clearTimeout(autoT); R.audioInit(); R.keepAwake(); show('#start', false); scr = 'board'; restart(); if (cam) R.startCam(); }
  $('#goCam').onclick = () => begin(true); $('#goKey').onclick = () => begin(false);
  function fillDed() {
    $('#dedTo').textContent = S.dedPara || '';
    $('#dedBody').innerHTML = (S.dedTexto || '').split(/\n+/).filter(x => x.trim()).map(p => `<p>${esc(p)}</p>`).join('');
    $('#dedSign').innerHTML = esc(S.dedAssin || '').replace(/\n/g, '<br>');
    show('#dedic', !!((S.dedPara || '') + (S.dedTexto || '')).trim());
  }
  $('#dedListen').onclick = () => { R.audioInit(); R.speak([S.dedPara, S.dedTexto, S.dedAssin].filter(Boolean).join('. ').replace(/\n/g, ' ')); };
  addEventListener('resize', () => { if (isGrid() && S.access !== 'olhar') render(); });

  applyLook(); modeLabel(); build(); render();
  fillDed();
  if (location.hash === '#auto') { // aberto pelo atalho: mostra a dedicatória por alguns segundos e começa sozinho
    show('#autoBar', true); requestAnimationFrame(() => requestAnimationFrame(() => $('#autoBar').classList.add('go')));
    autoT = setTimeout(() => begin(true), 10000);
  }
  R.log('app aberto');
})();
