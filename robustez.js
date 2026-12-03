/* Robustez: registro de erros, tela sempre ligada e diagnóstico */
(function () {
  R.logs = R.store.get('relma_log', []);
  R.log = m => {
    R.logs.push(new Date().toLocaleString('pt-BR') + ' ' + m);
    if (R.logs.length > 150) R.logs = R.logs.slice(-150);
    R.store.set('relma_log', R.logs);
  };
  addEventListener('error', e => R.log('ERRO ' + (e.message || '') + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', e => R.log('ERRO (promessa) ' + ((e.reason && e.reason.message) || e.reason)));

  // impede a tela de apagar/descansar enquanto o app está aberto
  let wl = null;
  R.keepAwake = async () => {
    try {
      if ('wakeLock' in navigator && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); }
    } catch (e) { R.log('tela sempre ligada indisponível: ' + e.message); }
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) R.keepAwake(); });

  R.diag = () => {
    const s = Object.assign({}, R.S);
    ['aiKey', 'elKey'].forEach(k => { if (s[k]) s[k] = '(definida)'; });
    delete s.phrasesTxt; delete s.sobre;
    return ['Relma — diagnóstico', 'App instalado: ' + (R.isApp ? 'sim' : 'não') + ' · armazenamento protegido: ' + (R.persisted ? 'sim' : 'não'), new Date().toLocaleString('pt-BR'), navigator.userAgent,
      'Tela ' + innerWidth + 'x' + innerHeight, 'Ponteiro calibrado: ' + (R.ptr && R.ptr.ready() ? 'sim (erro ' + Math.round(R.ptr.err() * 100) + '% da tela)' : 'não'),
      JSON.stringify(s, null, 1), '--- registro ---', ...R.logs.slice(-80)].join('\n');
  };
  R.download = (name, text, type = 'text/plain') => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
  };
})();
