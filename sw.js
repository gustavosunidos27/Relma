/* Service worker do Relma: guarda o app no aparelho para abrir rápido e funcionar sem internet.
   A versão é trocada automaticamente a cada publicação (GitHub Actions). */
const VERSAO = '__VERSAO__';
const APP = 'relma-app-' + VERSAO;
const PESADOS = 'relma-pesados-mp0.10.14'; // reconhecimento facial: só muda quando a biblioteca mudar

const ARQUIVOS = [
  './', 'index.html', 'estilo.css', 'manifest.webmanifest',
  'js/config.js', 'js/robustez.js', 'js/pwa.js', 'js/palavras.js', 'js/voz.js', 'js/avisos.js',
  'js/ponteiro.js', 'js/camera.js', 'js/ia.js', 'js/app.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon.svg'
];
const RECONHECIMENTO = [
  'vendor/mediapipe/vision_bundle.mjs',
  'vendor/mediapipe/wasm/vision_wasm_internal.js', 'vendor/mediapipe/wasm/vision_wasm_internal.wasm',
  'vendor/models/face_landmarker.task'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    await (await caches.open(APP)).addAll(ARQUIVOS);
    // o reconhecimento é grande: tenta guardar, mas não impede a instalação se falhar
    try { const c = await caches.open(PESADOS); for (const f of RECONHECIMENTO) if (!await c.match(f)) await c.add(f); } catch (err) {}
  })());
  // não troca de versão sozinho: espera quem cuida tocar em "Atualizar"
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('relma-') && k !== APP && k !== PESADOS) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => { if (e.data === 'atualizar') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (/anthropic\.com|elevenlabs\.io|ntfy\.sh/.test(u.host)) return; // IA, voz e avisos: sempre pela internet
  const pesado = u.pathname.includes('/vendor/') || /fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|storage\.googleapis\.com/.test(u.host);
  if (pesado) {
    e.respondWith((async () => {
      const c = await caches.open(PESADOS);
      const hit = await c.match(req); if (hit) return hit;
      const r = await fetch(req);
      if (r.ok || r.type === 'opaque') c.put(req, r.clone());
      return r;
    })());
    return;
  }
  if (u.origin === location.origin) {
    e.respondWith((async () => {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try { return await fetch(req); }
      catch (err) { return (await caches.match('index.html')) || Response.error(); }
    })());
  }
});
