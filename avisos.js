/* Avisos no celular (ntfy.sh, gratuito) e botões da casa (webhooks) */
(function () {
  // Publica em ntfy.sh no formato JSON (aceita acentos e não precisa de cadastro).
  // Quem cuida instala o app "ntfy" no celular e assina o mesmo tópico.
  R.notify = async (topic, message, urgent) => {
    topic = (topic || '').trim(); if (!topic) return false;
    try {
      const r = await fetch('https://ntfy.sh/', {
        method: 'POST',
        body: JSON.stringify({
          topic, message,
          title: urgent ? R.S.nome + ' está chamando!' : 'Mensagem de ' + R.S.nome,
          priority: urgent ? 5 : 3,
          tags: [urgent ? 'rotating_light' : 'speech_balloon']
        })
      });
      return r.ok;
    } catch (e) { return false; }
  };

  // Linha da casa: "Rótulo | URL" ou "Rótulo | POST URL"
  R.homeItems = () => (R.S.homeTxt || '').split('\n').map(l => l.split('|')).filter(p => p.length >= 2 && p[0].trim() && p[1].trim())
    .map(p => ({ t: p[0].trim(), url: p.slice(1).join('|').trim() }));

  R.homeCall = async url => {
    let method = 'GET';
    const m = url.match(/^(GET|POST|PUT)\s+(.+)$/i); if (m) { method = m[1].toUpperCase(); url = m[2]; }
    try { await fetch(url, { method, mode: 'no-cors' }); return true; } catch (e) { return false; }
  };
})();
