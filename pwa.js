/* App instalável: guarda o app no aparelho, oferece "Instalar" e avisa quando há versão nova */
(function () {
  const online = /^https?:$/.test(location.protocol);
  R.isApp = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
  R.isIOS = /iP(ad|hone|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // pede ao navegador para nunca apagar os ajustes, calibração e frases dela
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(ok => R.persisted = ok).catch(() => {});

  // ----- instalar -----
  let installEvt = null;
  const btns = () => [R.$('#btnInstall'), R.$('#goInstall')].filter(Boolean);
  const showInstall = on => btns().forEach(b => b.classList.toggle('hidden', !on));
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; showInstall(true); });
  addEventListener('appinstalled', () => { installEvt = null; showInstall(false); R.toast('Relma instalado! Agora ele abre pelo ícone.'); R.log && R.log('app instalado'); });
  R.install = async () => {
    if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; if (r.outcome === 'accepted') showInstall(false); installEvt = null; return; }
    if (R.isIOS) R.toast('No iPad/iPhone: toque em Compartilhar (quadrado com seta) e depois em "Adicionar à Tela de Início".', 9000);
    else R.toast('Use o menu do Chrome (⋮) > "Instalar Relma" ou "Adicionar à tela inicial".', 7000);
  };
  document.addEventListener('DOMContentLoaded', () => {
    btns().forEach(b => b.addEventListener('click', R.install));
    if (online && !R.isApp && R.isIOS) showInstall(true); // iOS não tem o aviso automático
  });

  // ----- atualizações -----
  if (online && 'serviceWorker' in navigator) {
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading) return; reloading = true; location.reload(); });
    navigator.serviceWorker.register('sw.js').then(reg => {
      const offer = w => {
        const b = R.$('#btnUpdate'); if (!b) return;
        b.classList.remove('hidden');
        b.onclick = () => { b.disabled = true; w.postMessage('atualizar'); };
        R.log && R.log('nova versão disponível');
      };
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing; if (!w) return;
        w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
      });
      setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000); // procura versão nova a cada hora
    }).catch(e => R.log && R.log('service worker: ' + e.message));
  }
})();
