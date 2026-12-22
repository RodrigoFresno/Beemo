# Beemo (BMO) — pacote web lite para GitHub Pages

Recriação fiel, para uso pessoal, do app **Beemo 2.2.5** (BMO, Hora de Aventura,
Turner/Cartoon Network), a partir do IPA Cordova/PhoneGap 2.3.0 extraído.
O `www/` original foi reaproveitado quase direto (estrutura e caminhos
preservados, assets reais, nada redesenhado); por cima entrou uma camada web
pequena (`shim.js` + `web.css` + `sw.js`) que substitui o Cordova e os plugins
nativos. **Nada foi publicado** — este pacote só vai ao ar depois da aprovação
e da criação do repositório vazio pelo dono.

## Estrutura

- `index.html` — entrada (metas iOS tela-cheia, sem manifest)
- `shim.js` — camada web: substitui Cordova + 9 plugins (carrega antes do app)
- `web.css` — layout tela-cheia por cima do CSS original
- `sw.js` — service worker, cache `beemo-v5`
- `icon.png` (1024) e `apple-touch-icon.png` (180)
- Pastas originais: `js/`, `css/`, `images/`, `audio/`, `camera/`, `kompy/`,
  `parade/`, `music/`, `alarms/`, `ringtones/`, `soundboard/`, `wallpaper/`,
  `help/`, `football/` etc.
- `tools/verify_refs.py` — verificador de referências (ver abaixo)
- `MANIFEST.md` — inventário de todos os arquivos com tamanhos

## Shims implementados (`shim.js`)

- **Tudo desbloqueado, sem depender de estado salvo (v2)**: `BMO.upgraded`
  é `true` fixo no código (`js/base.js`), os gates do menu foram removidos,
  a tela de compra (`.upgradeView`/Buy Now) e o item Restore Purchases do
  Help foram removidos/neutralizados — nenhuma tela de compra é alcançável.
  Kompy, Conversation Parade, Music e Wallpaper abertos (o conteúdo já vinha
  no pacote original; o cadeado era só CSS + flag). Todo acesso a storage
  passa por `BeemoStorage` (wrapper seguro com fallback em memória), porque
  `localStorage` cru pode lançar no acesso (iframe sandboxed), lançar no
  `setItem` (privado/quota) ou não persistir — era isso que travava a
  abertura/skin. Marcador discreto `v3` no canto da tela.
- **LowLatencyAudio via WebAudio**: MP3 reais buscados e decodificados uma vez
  por clipe, lazy por conjunto/módulo; desbloqueio no primeiro toque; vozes
  limitadas como no original; loops sem empilhar. Sem data-URI de áudio e sem
  seek/play em elemento nativo.
- **MicLevel** via `getUserMedia` + `AnalyserNode` (nível RMS; nada é gravado
  nem monitorado). Sem permissão de microfone, aviso honesto + nível sintético
  para o Parade conseguir responder.
- **Câmera/biblioteca**: câmera ao vivo via `getUserMedia` (traseira) com
  Cancelar/Fotografar/Biblioteca; biblioteca e fallback via input file.
- **SaveImage/Canvas2Image**: compartilhar (`navigator.share` com arquivo,
  quando disponível) ou baixar a imagem final.
- **LocalNotification**: alarmes por timer com a página aberta (repetições
  diária/semanal restauradas ao abrir). **Alarme web só toca com o Beemo
  aberto** — aviso na tela de alarmes e ao criar o primeiro alarme.
- **Acelerômetro/DeviceMotion**: listener original + pedido de permissão iOS
  no primeiro gesto; `resign` sintetizado ao esconder a página (pausa jogos).
- **Stubs/no-op**: `notification`, `connection`, `globalization` (retorna fuso
  fora da lista da Cartoon Network, então o schedule XML é pulado pelo fallback
  do próprio app — nenhuma chamada à Cartoon Network), `splashscreen`,
  `device`, `AppVersion` (2.2.5), `Bango` e `PlayHaven` (este é chamado sem
  guard no original; sem shim quebrava).
- **Desktop**: mouse/teclado sintetizam toque só para mouse/caneta (toque real
  usa os handlers originais); setas = D-pad, Enter/Espaço/C = vermelho,
  X = verde, Esc = triângulo, M = menu.

## Tela cheia iPhone (tela de início)

Sem manifest; `apple-mobile-web-app-capable`, status bar `black-translucent`,
`viewport-fit=cover`. Janela de design 320×568 (recorte iPhone 4" original,
container 384×568) escalada sem distorcer, centrada; em standalone retrato a
altura cobre a tela física (`window.screen.height`), fundo contínuo na cor do
corpo do Beemo (`#66bdb0`) nas sobras — sem faixas pretas. Câmera/Wallpaper em
tela cheia usam fundo escuro e botões respeitando safe-area (abaixo do relógio,
acima do indicador). Um toque só em tudo; nenhum listener global gera clique
fantasma. Nenhuma variável chamada `screen` no pacote.

## Botões / touch (v3)

Auditoria completa contra o IPA original (geometria desenhada idêntica;
os bugs eram de contexto web + zonas mortas originais). Correções:
metas standalone/`viewport-fit=cover` estavam comentadas (faixas no
modo tela de início) e agora estão ativas; áreas de toque da faceplate
e do painel de música ampliadas por padding sem mover nenhum desenho
(menu 41×41→53×51, triângulo 74×72→86×84, vermelho 75×81→86×94,
verde 52×57→64×70, cruz 138×133→150×145, botões de música
40×40→52×52, em coordenadas de design); D-pad resolvido por geometria
(eixo dominante, centro da cruz incluído — antes havia uma zona morta
de ~33×32 no centro desenhado); `elementFromPoint` com coordenadas
client (não page, que deslocava o hit test com toolbar/scroll);
`touchcancel` solta o botão; dois dedos no mesmo botão não soltam ao
levantar um; linha de menu seleciona ao tocar em filho da linha
(span/div), setas de opção do Alarms não selecionam a linha; tap do
Zepto tolera deriva de 24px e pressão de até 2,5s (antes 13px/1s) e
não é roubado pelo segundo dedo; clique fantasma pós-toque é engolido;
botões pequenos internos (setas prev/next, opt arrows 20×20→48×38,
close/back da câmera, Y/N do play-again, dots do sticker picker)
ganharam área invisível maior. Cache `beemo-v4`, marcador `v4`.
Detalhes e números: `../beemo/BUTTONS_FIX_REPORT.md`.

## Service worker

Cache versionado `beemo-v5`, stale-while-revalidate (index incluído: responde
do cache e atualiza em segundo plano, sem prender versão velha). **MP3 não é
interceptado** — áudio vai direto à rede/cache do navegador.

## Correções e conversões documentadas

- **`game_win8`**: referência ativa quebrada no original
  (`...thatWasAWESOME.mp3.mp3`, extensão duplicada) corrigida para
  `audio/games/General_Games11_thatWasAWESOME.mp3`.
- **Loops de música WAV→MP3**: os 7 loops ativos foram substituídos pelos MP3
  convertidos, nos mesmos caminhos com extensão `.mp3`
  (`music/audio/sb1/1_loop.mp3`, `sb2/2_loop.mp3`, `sb3/3_loop.mp3`,
  `sb4/4_loop.mp3`, `rb1/1_rhythm_loop.mp3`, `rb2/2_rhythm_loop.mp3`,
  `rb3/3_rhythm_loop.mp3`) e as referências em `js/audio.js` ajustadas.
  Os 18 WAV legados (código comentado/morto) foram removidos junto das
  referências comentadas. Alarmes já tinham MP3 equivalentes em
  `alarms/audio/`; as conversões CAF não foram duplicadas.
- **Ringtones**: preview toca; botão vira **Download / Share** do MP3, com
  aviso de que o iPhone não instala ringtone a partir de web app (sem botão
  morto de iTunes).
- **Wallpaper**: compartilha/baixa a imagem final e instrui a aplicar pelo
  Fotos (web app não define papel de parede direto no iOS).
- **Sem gravação de voz**: não existe no app original (apesar do
  `Capture.bundle`); nada foi inventado.
- Robustez web mínima no código original: `transitionend` padrão com fallback
  por timeout (Music/Câmera/Wallpaper/carrossel não travam se o evento não
  vier), preload de imagens com `onerror`, arrastos divididos pela escala,
  pinch/rotação de stickers por dois dedos, links externos HTTPS `_blank`,
  sufixo de som de alarme `.caf`→`.mp3`, preload de conjuntos de áudio em
  paralelo (o serial original travaria Music/Soundboard por HTTP).

## Excluído de propósito (morto no original)

Cordova e `plugins/` (substituídos pelo shim), JS mortos
(`animation-sheet*.js` variantes antigas, `coming-soon-view.js`, Zepto antigo),
testes do Kompy (`test.html`, `anim-tester.html`, levels de teste, debug do
Impact), faces Buzz/Dizzy + sons, `group_21.png`, MP3s aleatórios mortos do
Parade (Random02, 04–08), todos os `.wav`. Nada referenciado em tempo de
execução foi removido.

## Verificação

```
python3 tools/verify_refs.py
```

Confere referências de HTML/CSS/JS, módulos ImpactJS do Kompy e nomes montados
dinamicamente (fundos da câmera 01–20, stickers dos 9 grupos, wallpapers
01–15, sons de alarme): **zero referências quebradas**.

## Limites conhecidos

- Alarme só toca com o app aberto (notificação do navegador é best-effort).
- Ringtone não instala pelo web app; wallpaper aplica pelo Fotos.
- Parade precisa de permissão de microfone (fallback sintético sem ela).
- Câmera ao vivo precisa de permissão; sem ela, seletor do sistema.
- Shake/movimento precisa de permissão iOS e teste no aparelho.
- Loops de música são MP3 convertidos dos WAV originais (possível micro-gap
  de encoder; o loop WebAudio compensa quase tudo).
- Assets são material Turner/Cartoon Network: uso pessoal, sem licença de
  redistribuição.
- Áudio/câmera/microfone/movimento reais e o standalone da tela de início só
  o iPhone confirma.

## v4 — botões inteiros (content-box)

O app original foi autorado em `content-box`: `width/height` do `.btn`
é o sprite desenhado e o `padding` é área de toque extra, com
`overflow:hidden` e o sprite no span interno. Um reset global
`*{box-sizing:border-box}` (presente no shell do Space no Muse)
encolhia cada span exatamente pelo padding e cortava o sprite no
canto superior esquerdo — D-pad 118×113→86×81 visível, triângulo
58×56→30×28, vermelho 60×66→34×38, verde 37×42→10×14, menu
21×21→0×0 invisível. `web.css` restaura `content-box` em toda a
subárvore `.crop` (elementos que o original quer `border-box` têm
seletores mais específicos e mantêm). Cache `beemo-v4`, marcador `v4`.
Prova visual: `../beemo/visual-proof-faceplate.png`.

## v5 — dublagem pt-BR

238 arquivos de fala substituídos por dublagem pt-BR nos mesmos caminhos
(246 falas; reações sem fala e música/efeitos ficam originais), textos de
tela traduzidos (menu, Desfile da Conversa com timings remedidos, Caixa de
Vozes com 93 rótulos, título do Parade redesenhado). Marcador na tela
inicial: `v5 · tudo desbloqueado · dublado em português`. Cache
`beemo-v5`. Detalhes, receitas de voz e testes: `../beemo/DUBLAGEM.md`.

## v8 — Select troca só a voz + voz confiável

O **primeiro Select** (azul alongado da esquerda, embaixo da faceplate,
antes decorativo) virou a chave da dublagem: **aceso azul-claro =
dublado em português** (padrão), **apagado = voz original em inglês**.
Textos da tela ficam sempre em português — a chave troca só a voz.
Estado persistido no storage seguro (`BMO_dublado`); trocar para a
fala atual e a próxima já sai no idioma escolhido, sem reiniciar.
Feedback com os cliques originais: `uiconfirm` ao ligar, `uicancel`
ao desligar. Hotspot medido na `faceplate_detached.png` (azul
x134–245, y999–1014 em 768×1136 → container x67–122,5, y499,5–507),
área de toque x57–133, y490–524, um toque só com anti clique-fantasma;
desce junto com a faceplate no Music.

Áudios: falas dubladas pt-BR nos caminhos originais (238 arquivos);
inglês original em `en/<mesmo caminho>` no pacote lite e, no pacote
texto publicado, em chunks `assets-en-0..3.js` **fora do precache**,
baixados só no primeiro desligamento e depois guardados no cache
runtime do service worker. Reações, música, efeitos e cliques são
únicos, sem duplicar. Hashes conferidos contra os dublados atuais e
o backup pré-dublagem.

Voz intermitente consertada: fala/clique nunca é descartado em
silêncio — sem `loaded`, entra em fila e o preload é disparado;
`play()` rejeitado retenta em intervalos curtos e no próximo
toque/gesto até timeout generoso (45s); unlock em lotes de 4 por
gesto (cliques > falas > resto) em vez de dezenas simultâneas;
preload de módulo carrega intro/UI primeiro. `<audio>` nativo
desbloqueado sem mute no gesto, sem AudioContext no caminho de
playback. Cache `beemo-v8`, **sem marcador de versão visível**.
