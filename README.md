# Relma

**Comunicação pelos olhos.** Um app gratuito para quem só consegue mover os olhos: escolhe letras e frases
piscando, olhando para os lados ou apontando com o olhar, e o app fala em voz alta — inclusive com uma voz clonada.

Feito em família, para a Relma.

## Como usar
Abra o endereço do app no Chrome (computador ou tablet Android) e toque em **Instalar**.
No iPad/iPhone: Safari → Compartilhar → **Adicionar à Tela de Início**.

Depois de aberto uma vez, funciona sem internet (a IA, a voz clonada e os avisos no celular precisam de internet).

## Recursos
- Quatro jeitos de escolher: piscada com varredura (como a prancheta), olhar para os lados,
  apontar com os olhos (a webcam vira um ponteiro) e mouse/rastreador ocular.
- Calibração guiada por voz e tela para posicionar a câmera.
- Frases rápidas por categoria, histórico, SIM/NÃO em tela cheia.
- IA (Claude) para completar frases a partir das iniciais e sugerir respostas a perguntas ouvidas.
- Voz clonada (ElevenLabs), alarme que toca no celular de quem cuida (ntfy), botões para a casa.
- Privacidade: ajustes, chaves de API e frases ficam só no aparelho.

## Desenvolvimento
- Código puro (HTML, CSS, JavaScript), sem etapa de compilação.
- Cada envio para `main` publica no GitHub Pages (`.github/workflows/publicar.yml`), que também embute o
  reconhecimento facial MediaPipe para funcionar sem internet.
- Testes: `sh tests/montar_local.sh && python3 -m http.server 8765 -d _site` e `python3 tests/teste_app.py`.
