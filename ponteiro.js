/* Ponteiro pelo olhar (webcam).
   Aprende, na calibração de 9 pontos, como a posição da íris corresponde a um ponto da tela
   (regressão com termos quadráticos e regularização). Depois só prevê. */
(function () {
  let model = R.store.get('relma_ptr', null);

  function expand(z) {
    const gx = (z[0] + z[2]) / 2, gy = (z[1] + z[3]) / 2;
    return [1, ...z, gx * gx, gy * gy, gx * gy];
  }
  function solve(A, b) {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      const d = M[c][c] || 1e-9;
      for (let r = 0; r < n; r++) { if (r === c) continue; const f = M[r][c] / d; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map((r, i) => r[n] / (r[i] || 1e-9));
  }
  function raw(m, f) {
    const x = expand(f.map((v, i) => (v - m.mu[i]) / m.sd[i]));
    let px = 0, py = 0; for (let i = 0; i < x.length; i++) { px += x[i] * m.wx[i]; py += x[i] * m.wy[i]; }
    return [px + m.off[0], py + m.off[1]];
  }
  function fit(samples) {
    const m = samples[0].f.length, N = samples.length;
    const mu = Array(m).fill(0), sd = Array(m).fill(0);
    samples.forEach(s => s.f.forEach((v, i) => { mu[i] += v / N; }));
    samples.forEach(s => s.f.forEach((v, i) => { sd[i] += (v - mu[i]) ** 2 / N; }));
    for (let i = 0; i < m; i++) sd[i] = Math.max(Math.sqrt(sd[i]), 1e-4);
    const X = samples.map(s => expand(s.f.map((v, i) => (v - mu[i]) / sd[i])));
    const n = X[0].length, lam = 3;
    const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => X.reduce((a, r) => a + r[i] * r[j], 0) + (i === j && i > 0 ? lam : 0)));
    const bx = Array.from({ length: n }, (_, i) => X.reduce((a, r, k) => a + r[i] * samples[k].x, 0));
    const by = Array.from({ length: n }, (_, i) => X.reduce((a, r, k) => a + r[i] * samples[k].y, 0));
    const mdl = { mu, sd, wx: solve(A, bx), wy: solve(A, by), off: [0, 0] };
    mdl.err = samples.reduce((a, s) => { const p = raw(mdl, s.f); return a + Math.hypot(p[0] - s.x, p[1] - s.y); }, 0) / N;
    return mdl;
  }

  R.ptr = {
    ready: () => !!model,
    fit(samples) { model = fit(samples); R.store.set('relma_ptr', model); return model; },
    predict(f) { return (model && f) ? raw(model, f) : null; },
    nudge(dx, dy) { if (!model) return; model.off = [model.off[0] + dx, model.off[1] + dy]; R.store.set('relma_ptr', model); },
    err: () => model ? (model.valErr ?? model.err) : null,
    setValErr(e) { if (model) { model.valErr = e; R.store.set('relma_ptr', model); } },
    clear() { model = null; R.store.set('relma_ptr', null); },
    _fitRaw: fit, _raw: raw
  };
})();
