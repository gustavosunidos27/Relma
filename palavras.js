/* Previsão de palavras em português + aprendizado das palavras que ela usa */
(function () {
  const BASE = ('que não de eu você para com uma um por mais quero estou está muito bem obrigada sim me isso aqui agora tudo vai ele ela meu minha casa dor água hoje amanhã ontem também como quando onde porque mas tem ter fazer favor pode posso preciso chama chamar ajuda virar posição cabeça perna pernas braço costas barriga pescoço olho olhos boca nariz garganta peito pé pés mão mãos coceira coçando frio calor quente gelado banho fralda aspirar secreção remédio médico médica enfermeira enfermeiro hospital cama travesseiro coberta lençol cobertor janela porta luz televisão novela filme jornal música rádio celular telefone ligar desligar aumentar abaixar volume baixo alto devagar rápido depois antes sempre nunca ainda já sono dormir acordar descansar cansada fome comida comer beber suco café leite chá sopa dente dentes cabelo pentear unha creme óculos ventilador abrir fechar levantar sentar deitar mudar arrumar limpar trocar olhar ver ouvir falar ler saber sei acho gosto gostei amo te amor saudade saudades feliz triste medo preocupada calma tranquila nervosa chateada desculpa bom boa dia noite tarde semana domingo segunda terça quarta quinta sexta sábado filho filha filhos netos neto neta marido genro nora irmão irmã mãe pai família amigo amiga visita padre pastor igreja deus oração rezar missa culto notícia notícias conta conversa pergunta problema certo errado outro outra mesmo nada alguém ninguém todos coisa lugar hora horas minuto tempo vez primeiro último perto longe dentro fora cima embaixo esquerda direita frente lado pouco menos melhor pior grande pequeno difícil importante urgente pronto chega parar espera esperar voltar vem venha vou vamos foi era estava dói doendo doeu sentindo sinto falta respirar respiração tosse engasgada enjoo febre pressão xixi sonda aparelho bateria carregar internet mensagem foto fotos vídeo mexer coloca tira põe pega traz leva chamem vocês obrigado').split(' ');
  const RANK = new Map(); BASE.forEach((w, i) => { if (!RANK.has(w)) RANK.set(w, i); });
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let learned = R.store.get('oqf_words', {});

  R.words = {
    suggest(pre) {
      if (!pre) return [];
      const p = norm(pre), cand = new Map();
      for (const [w, i] of RANK) if (norm(w).startsWith(p) && w !== pre) cand.set(w, 1 - i / RANK.size);
      for (const w in learned) if (norm(w).startsWith(p) && w !== pre) cand.set(w, (cand.get(w) || 0) + learned[w] * 2);
      return [...cand.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0]);
    },
    learn(t) {
      for (const w of t.toLowerCase().split(/[^a-zà-ÿç]+/i)) if (w.length > 1) learned[w] = (learned[w] || 0) + 1;
      R.store.set('oqf_words', learned);
    },
    forget() { learned = {}; R.store.set('oqf_words', learned); }
  };
})();
