/* Câmera + MediaPipe Face Landmarker.
   A cada quadro chama R.onFrame(f) com:
   face  — rosto encontrado
   blink — 0..1, quanto o olho está fechado (suavizado)
   h, v  — direção do olhar (bruta; a calibração diz o que é esquerda/direita/cima)
   pf    — medidas da íris dentro de cada olho, para o ponteiro pelo olhar
   iod, cx, cy — tamanho e posição do rosto no quadro, para a tela de posicionamento */
(function () {
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
  const S = () => R.S;
  const video = () => R.$('#cam');
  let lm = null, stream = null, looping = false, lastVT = -1, lastFrameAt = 0;
  let ema = 0, eh = 0, ev = 0;
  R.camOn = false;
  R.getStream = () => stream;

  const ERR = {
    NotAllowedError: 'permissão da câmera negada — clique no ícone de câmera na barra de endereço e permita',
    NotFoundError: 'nenhuma câmera encontrada — confira se a webcam está conectada',
    NotReadableError: 'a câmera está em uso por outro programa (Zoom, Teams, app Câmera…) — feche-o e tente de novo',
    OverconstrainedError: 'esta câmera não aceitou a configuração — escolha outra em Ajustes',
    SecurityError: 'o navegador bloqueou a câmera nesta janela — abra o index.html direto no Google Chrome'
  };
  R.camErr = e => ERR[e.name] || ('erro da câmera: ' + (e.name || '') + ' ' + (e.message || e));
  const setCam = (st, msg) => { R.$('#camDot').className = 'dot ' + st; R.$('#camTxt').textContent = msg; };

  R.applyVideo = () => R.$('#camWrap').classList.toggle('hidden', !(stream && S().showVideo === '1'));

  R.fillCams = async () => {
    const sel = R.$('#cfg [data-k=camId]'); if (!sel) return;
    try {
      const ds = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
      sel.innerHTML = '<option value="">Padrão do sistema</option>' + ds.map((d, i) => `<option value="${R.esc(d.deviceId)}">${R.esc(d.label || ('Câmera ' + (i + 1)))}</option>`).join('');
      sel.value = S().camId || '';
    } catch (e) {}
  };

  R.openStream = async () => {
    if (stream) stream.getTracks().forEach(t => { t.onended = null; t.stop(); });
    const v = S().camId ? { deviceId: { exact: S().camId } } : { width: { ideal: 1280 }, height: { ideal: 720 } };
    stream = await navigator.mediaDevices.getUserMedia({ video: v, audio: false });
    video().srcObject = stream; await video().play();
    const tr = stream.getVideoTracks()[0];
    if (tr) tr.onended = () => { R.log && R.log('câmera desconectada'); setCam('err', 'Câmera desconectada — tentando religar…'); setTimeout(() => R.openStream().catch(() => {}), 1500); };
    R.$('#evt').textContent = 'Usando: ' + ((tr && tr.label) || 'câmera');
    lastFrameAt = performance.now();
    R.fillCams(); R.applyVideo();
    const pv = R.$('#posVideo'); if (pv) pv.srcObject = stream;
  };

  R.startCam = async () => {
    R.audioInit();
    if (lm && stream) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCam('err', 'Câmera indisponível — abra o index.html no Google Chrome'); return false;
    }
    try { setCam('wait', 'Pedindo acesso à câmera…'); await R.openStream(); }
    catch (e) { stream = null; const m = R.camErr(e); setCam('err', m); R.toast(m, 7000); R.log && R.log('câmera: ' + m); return false; }
    try {
      setCam('wait', 'Carregando reconhecimento do rosto…');
      lm = await loadLandmarker();
    } catch (e) {
      R.log && R.log('reconhecimento: ' + (e.message || e));
      lm = null;
      const m = 'a câmera ligou, mas o reconhecimento não baixou — confira a internet ou se o antivírus bloqueia cdn.jsdelivr.net e storage.googleapis.com';
      setCam('err', m); R.toast(m, 8000); R.log && R.log(m); return false;
    }
    R.camOn = true; setCam('ok', 'Câmera ligada');
    if (!looping) { looping = true; loop(); }
    return true;
  };

  // Carrega o reconhecimento do rosto. No app instalado os arquivos vêm do próprio app
  // (funciona sem internet); abrindo o index.html direto do computador, vêm da internet.
  async function loadLandmarker() {
    const here = p => new URL(p, location.href).href;
    const tries = [];
    if (/^https?:$/.test(location.protocol)) tries.push({ b: here('vendor/mediapipe/vision_bundle.mjs'), w: here('vendor/mediapipe/wasm'), m: here('vendor/models/face_landmarker.task') });
    tries.push({ b: MP + '/vision_bundle.mjs', w: MP + '/wasm', m: MODEL });
    let last = null;
    for (const t of tries) {
      try {
        const vis = await import(t.b);
        const fs = await vis.FilesetResolver.forVisionTasks(t.w);
        for (const m of [t.m, MODEL]) {
          const o = d => ({ baseOptions: { modelAssetPath: m, delegate: d }, runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true });
          try { return await vis.FaceLandmarker.createFromOptions(fs, o('GPU')); }
          catch (e) { try { return await vis.FaceLandmarker.createFromOptions(fs, o('CPU')); } catch (e2) { last = e2; R.log && R.log('modelo ' + m.split('/').slice(-2).join('/') + ': ' + (e2.message || e2)); } }
        }
      } catch (e) { last = e; R.log && R.log('carregar ' + t.b + ': ' + (e.message || e)); }
    }
    throw last || new Error('falhou');
  }

  // vigia: se os quadros pararem de chegar, reabre a câmera
  setInterval(() => {
    if (R.camOn && !document.hidden && performance.now() - lastFrameAt > 6000) {
      R.log && R.log('câmera sem imagem há 6 s — reabrindo');
      lastFrameAt = performance.now();
      R.openStream().catch(e => R.log && R.log('reabrir câmera falhou: ' + R.camErr(e)));
    }
  }, 3000);

  let faceOk = null;
  function loop() {
    const vd = video();
    if (lm && vd.readyState >= 2 && vd.currentTime !== lastVT) {
      lastVT = vd.currentTime; lastFrameAt = performance.now();
      let r = null; try { r = lm.detectForVideo(vd, performance.now()); } catch (e) {}
      if (r) handle(r, vd);
    }
    requestAnimationFrame(loop);
  }

  // posição da íris ao longo do eixo do olho (0 = canto interno, 1 = externo) e na vertical
  function eyeFeat(P, a, b, top, bot, asp) {
    const A = P[a], B = P[b];
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    const irisIdx = [468, 473].reduce((best, k) => (P[k] && (!best || Math.hypot(P[k].x - mx, P[k].y - my) < Math.hypot(P[best].x - mx, P[best].y - my))) ? k : best, null);
    if (irisIdx == null) return null;
    const I = P[irisIdx];
    const ex = (B.x - A.x) * asp, ey = B.y - A.y, w = Math.hypot(ex, ey) || 1e-6, ux = ex / w, uy = ey / w;
    const dx = (I.x - A.x) * asp, dy = I.y - A.y;
    const along = (dx * ux + dy * uy) / w;
    const perp = (-dx * uy + dy * ux) / w;
    return [along, perp, (P[bot].y - P[top].y) / w];
  }

  function handle(r, vd) {
    const bs = r.faceBlendshapes && r.faceBlendshapes[0];
    const P = r.faceLandmarks && r.faceLandmarks[0];
    if (!bs || !P) {
      if (faceOk !== false) { faceOk = false; R.$('#faceTxt').textContent = 'Rosto não encontrado'; setCam('wait', 'Rosto não encontrado'); }
      R.onFrame && R.onFrame({ face: false, blink: 0, h: 0, v: 0, pf: null }); return;
    }
    if (faceOk !== true) { faceOk = true; R.$('#faceTxt').textContent = 'Rosto ok'; setCam('ok', 'Câmera ligada'); }
    const c = {}; for (const x of bs.categories) c[x.categoryName] = x.score;
    const L = c.eyeBlinkLeft || 0, Rr = c.eyeBlinkRight || 0;
    const b = S().eye === 'qualquer' ? Math.max(L, Rr) : (L + Rr) / 2;
    ema = ema * 0.4 + b * 0.6;
    const h = (c.eyeLookOutLeft || 0) + (c.eyeLookInRight || 0) - (c.eyeLookInLeft || 0) - (c.eyeLookOutRight || 0);
    const v = (c.eyeLookUpLeft || 0) + (c.eyeLookUpRight || 0) - (c.eyeLookDownLeft || 0) - (c.eyeLookDownRight || 0);
    eh = eh * 0.6 + h * 0.4; ev = ev * 0.6 + v * 0.4;

    const asp = (vd.videoWidth || 16) / (vd.videoHeight || 9);
    // os dois olhos medidos no mesmo sentido (da esquerda para a direita da imagem)
    const e1 = eyeFeat(P, 33, 133, 159, 145, asp), e2 = eyeFeat(P, 362, 263, 386, 374, asp);
    const pf = (e1 && e2) ? [e1[0], e1[1], e2[0], e2[1], h, v] : null;
    const iod = Math.hypot((P[33].x - P[263].x) * asp, P[33].y - P[263].y) / asp; // fração da largura do quadro
    R.onFrame && R.onFrame({ face: true, blink: ema, h: eh, v: ev, pf, iod, cx: (P[33].x + P[263].x) / 2, cy: (P[33].y + P[263].y) / 2, rawBlink: b });
  }
})();
