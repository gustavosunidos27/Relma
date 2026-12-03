/* Inteligência artificial (Claude) para poupar letras:
   - complete(): transforma iniciais / começo de frase em frases completas
   - answers(): sugere respostas para uma pergunta que alguém fez em voz alta
   E microfone (reconhecimento de fala do Chrome) para ouvir a pergunta. */
(function () {
  const S = () => R.S;

  function sys() {
    return `Você ajuda ${S().nome}, uma mulher que tem uma doença que a impede de falar e de se mexer. Ela se comunica apenas com os olhos, escolhendo letras uma a uma, o que é lento e cansativo. Sua tarefa é adivinhar o que ela quer dizer para poupar esforço.
Escreva sempre em português do Brasil, em primeira pessoa, no feminino, frases curtas e naturais (até 12 palavras), do jeito que ela falaria em casa com a família ou cuidadores.
Responda SOMENTE com um array JSON de 4 strings, sem nenhum outro texto.` + (S().sobre ? `\n\nSobre ela (informado pela família): ${S().sobre}` : '');
  }

  function ctx() {
    const d = new Date();
    let c = `Agora são ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}.`;
    if (R.question) c += `\nA última coisa que alguém disse para ela foi: "${R.question}"`;
    if (R.hist.length) c += `\nFrases recentes dela: ${R.hist.slice(0, 5).map(x => `"${x}"`).join(', ')}`;
    return c;
  }

  async function call(prompt) {
    if (!S().aiKey) throw new Error('falta a chave da API em Ajustes');
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': S().aiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({ model: S().aiModel || 'claude-haiku-5-5', max_tokens: 400, system: sys(), messages: [{ role: 'user', content: prompt }] })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || ('erro ' + r.status));
    const t = (j.content || []).map(c => c.text || '').join('');
    const m = t.match(/\[[\s\S]*\]/);
    let arr = []; try { arr = m ? JSON.parse(m[0]) : []; } catch (e) {}
    return arr.filter(x => typeof x === 'string').map(s => s.trim()).filter(Boolean).slice(0, 4);
  }

  R.ai = {
    complete: text => call(`Ela escreveu até agora: "${text}"
Isso pode ser o começo de uma frase, palavras incompletas, palavras com letras faltando ou trocadas, ou só as iniciais de cada palavra (ex.: "qa" ou "q a" = "quero água"; "tcd" = "estou com dor").
${ctx()}
Sugira as 4 frases completas mais prováveis, da mais provável para a menos provável.`),
    answers: q => call(`Alguém acabou de dizer ou perguntar para ela: "${q}"
${ctx()}
Sugira 4 respostas curtas e diferentes entre si que ela provavelmente daria. Quando a pergunta permitir, inclua uma resposta de "sim" e uma de "não" com um pequeno complemento.`),
    test: () => call('Teste de conexão. Sugira 4 cumprimentos curtos.')
  };

  // ----- microfone: aperta o botão, a pessoa faz a pergunta, o app escuta uma frase -----
  let rec = null;
  R.listenOnce = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { R.toast('Este navegador não reconhece fala. Use o Google Chrome.'); return; }
    if (rec) { try { rec.stop(); } catch (e) {} rec = null; return; }
    if (!R.isQuiet()) speechSynthesis.cancel();
    rec = new SR(); rec.lang = 'pt-BR'; rec.continuous = false; rec.interimResults = false;
    const btn = R.$('#btnMic'); btn.classList.add('live'); btn.textContent = 'Ouvindo… fale agora';
    rec.onresult = e => {
      const t = Array.from(e.results).map(x => x[0].transcript).join(' ').trim();
      if (t.length > 2) R.onHeard && R.onHeard(t);
    };
    rec.onerror = e => {
      if (e.error === 'not-allowed') R.toast('Permita o microfone na barra de endereço do Chrome.', 5000);
      else if (e.error === 'no-speech') R.toast('Não ouvi nada. Aperte e fale de novo.');
      else if (e.error === 'network') R.toast('O reconhecimento de fala precisa de internet.');
    };
    rec.onend = () => { rec = null; btn.classList.remove('live'); btn.textContent = 'Ouvir pergunta'; };
    try { rec.start(); } catch (e) { rec = null; }
  };
})();
