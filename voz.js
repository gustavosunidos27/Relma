/* Som (bipes, alarme) e fala (voz do sistema ou voz por IA da ElevenLabs) */
(function () {
  const S = () => R.S;
  let AC = null;
  R.audioInit = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) {} };
  R.beep = (f = 880, d = 0.08, v = 0.15) => {
    if (!AC) return;
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.frequency.value = f; o.connect(g).connect(AC.destination);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.start(t); o.stop(t + d + 0.02);
  };

  let alarmT = null;
  R.alarmSound = on => {
    clearInterval(alarmT); if (!on) return;
    R.audioInit(); let hi = true;
    const ring = () => { R.beep(hi ? 1046 : 784, 0.35, 0.35); hi = !hi; };
    ring(); alarmT = setInterval(ring, 420);
  };

  // R.speaking: usado pelo microfone para não ouvir a própria voz do app
  R.speaking = false; let quietUntil = 0;
  R.isQuiet = () => !R.speaking && performance.now() > quietUntil;
  const done = () => { R.speaking = false; quietUntil = performance.now() + 1200; };

  const ptVoices = () => ('speechSynthesis' in window) ? speechSynthesis.getVoices().filter(v => /^pt/i.test(v.lang)) : [];
  R.voices = () => { const p = ptVoices(); return p.length ? p : (('speechSynthesis' in window) ? speechSynthesis.getVoices() : []); };

  R.speak = async t => {
    t = String(t || '').trim(); if (!t) return;
    R.stat('falas');
    if (S().elKey && S().elVoice) {
      try {
        const r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + encodeURIComponent(S().elVoice), {
          method: 'POST',
          headers: { 'xi-api-key': S().elKey, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg' },
          body: JSON.stringify({ text: t, model_id: 'eleven_multilingual_v2' })
        });
        if (!r.ok) throw new Error('erro ' + r.status);
        const a = new Audio(URL.createObjectURL(await r.blob()));
        R.speaking = true; a.onended = done; a.onerror = done;
        await a.play(); return;
      } catch (e) { done(); R.toast('Voz IA falhou (' + e.message + '). Usando voz do sistema.'); }
    }
    if (!('speechSynthesis' in window)) { R.toast('Este navegador não tem voz.'); return; }
    const u = new SpeechSynthesisUtterance(t.toLowerCase());
    u.lang = 'pt-BR'; u.rate = +S().rate;
    const v = speechSynthesis.getVoices().find(v => v.name === S().voice) || ptVoices().find(v => /pt-BR/i.test(v.lang)) || ptVoices()[0];
    if (v) u.voice = v;
    u.onend = done; u.onerror = done;
    R.speaking = true; speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
})();
