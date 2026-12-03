/* Configuração, armazenamento e utilidades compartilhadas. Tudo fica em window.R */
window.R = {};
(function () {
  R.$ = s => document.querySelector(s);
  R.$$ = s => [...document.querySelectorAll(s)];
  R.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  R.sleep = ms => new Promise(r => setTimeout(r, ms));
  R.median = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
  R.hoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  R.store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  R.LAYOUTS = {
    freq: ['A E O S R I', 'N D M U T C', 'L P V G H Q', 'B F Z J X Ç', 'Á É Ê Ó Ã Õ', '? , . K W Y'],
    alfa: ['A B C D E F', 'G H I J K L', 'M N O P Q R', 'S T U V W X', 'Y Z Ç Ã É Õ', '? , . Á Ê Ó']
  };

  R.PHRASES = [
    '# Cuidados', 'Estou com dor', 'Quero água', 'Quero mudar de posição', 'Preciso aspirar', 'Preciso trocar a fralda', 'Quero tomar banho', 'Está coçando', 'Arruma o travesseiro',
    '# Como estou', 'Estou bem', 'Não estou bem', 'Estou com frio', 'Estou com calor', 'Estou cansada', 'Estou com sono', 'Estou com medo',
    '# Pedidos', 'Liga a televisão', 'Muda de canal', 'Aumenta o volume', 'Abaixa o volume', 'Apaga a luz', 'Abre a janela', 'Chama alguém, por favor', 'Quero ficar sozinha um pouco',
    '# Carinho', 'Obrigada', 'Te amo', 'Que saudade', 'Fica aqui comigo', 'Que bom que você veio',
    '# Conversa', 'Sim', 'Não', 'Não sei', 'Talvez', 'Espera, quero falar mais', 'Não foi isso que eu quis dizer', 'Repete, por favor'
  ].join('\n');

  R.DEF = {
    nome: 'Relma', sobre: '',
    dedPara: 'Para Relma Lúcia Passos de Castro Mudo',
    dedTexto: 'Este aplicativo leva o seu nome porque nasceu para você.\nCada letra que você escolhe com o olhar é a sua voz chegando até nós — e nós estaremos sempre aqui para ouvir.\nObrigado por nos ensinar, todos os dias, que o amor sempre encontra um jeito de se dizer.',
    dedAssin: 'Com todo o nosso carinho,\nsua família',
    access: 'piscada',
    thr: 0.5, minBlink: 400, dblWin: 900, holdMs: 3000, eye: 'media',
    gazeDwell: 900, gazeCal: null,
    ptrSelect: 'tempo', ptrSmooth: 0.8, bigKeys: '1', ptrStab: 7, ptrGain: 0.9, ptrShow: '1', ptrLearn: '1', dwellMs: 1400,
    theme: 'noite', textScale: 1, faceAlert: '1',
    scanMs: 1600, firstExtra: 800, tick: '0', layout: 'freq', rowsTxt: R.LAYOUTS.freq.join('\n'),
    camId: '', showVideo: '1',
    phrasesTxt: R.PHRASES,
    voice: '', rate: 0.95, elKey: '', elVoice: '',
    aiKey: '', aiModel: 'claude-haiku-5-5', aiAuto: '1',
    ntfyCall: '', ntfyFam: '', homeTxt: '',
    restMin: 0
  };

  // aproveita os ajustes de piscada/voz da versão anterior, se existirem
  const velho = R.store.get('oqf_cfg', {});
  const herdar = {};
  ['thr', 'minBlink', 'dblWin', 'holdMs', 'eye', 'scanMs', 'firstExtra', 'camId', 'voice', 'rate', 'elKey', 'elVoice', 'showVideo'].forEach(k => { if (k in velho) herdar[k] = velho[k]; });
  R.S = Object.assign({}, R.DEF, herdar, R.store.get('relma_cfg', {}));
  // cópia de segurança diária dos ajustes (últimos 7 dias)
  R.backups = () => R.store.get('relma_bkp', []);
  R.save = () => R.store.set('relma_cfg', R.S);
  { // ao abrir o app pela primeira vez no dia, guarda como estava antes de qualquer mudança
    const b = R.backups(), d = R.hoje();
    if (R.store.get('relma_cfg', null) && (!b.length || b[0].d !== d)) { b.unshift({ d, cfg: R.store.get('relma_cfg', {}), ptr: R.store.get('relma_ptr', null) }); R.store.set('relma_bkp', b.slice(0, 7)); }
  }
  R.restoreBackup = i => {
    const b = R.backups()[i]; if (!b) return false;
    R.store.set('relma_cfg', b.cfg); if (b.ptr) R.store.set('relma_ptr', b.ptr); return true;
  };

  // histórico do que ela falou (mais recente primeiro)
  R.hist = R.store.get('relma_hist', []);
  R.addHist = t => {
    t = t.trim(); if (!t) return;
    R.hist = [t, ...R.hist.filter(x => x.toLowerCase() !== t.toLowerCase())].slice(0, 20);
    R.store.set('relma_hist', R.hist);
  };

  // estatísticas por dia
  R.stats = R.store.get('relma_stats', {});
  R.stat = (k, n = 1) => {
    const d = R.hoje(); const o = R.stats[d] || (R.stats[d] = { sel: 0, volta: 0, letras: 0, falas: 0, min: 0 });
    o[k] = (o[k] || 0) + n; R.store.set('relma_stats', R.stats);
  };

  let tt = null;
  R.toast = (m, ms = 2600) => { const t = R.$('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), ms); };
})();
