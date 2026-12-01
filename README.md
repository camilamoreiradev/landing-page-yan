# Preguiça Jiu-Jitsu — Landing page

Landing page do curso **Preguiça Jiu-Jitsu**, feita em React a partir do protótipo em
[`docs/referencia/Main.dc.html`](docs/referencia/Main.dc.html).

**Site de prévia:** https://camilamoreiradev.github.io/landing-page-yan/

## O que tem

- Mobile first, com ajustes para tablet e desktop
- Três idiomas (PT, EN, ES) e tema claro/escuro, salvos no navegador
- Animações de entrada ao rolar, pulso no botão de play, brilho no botão de compra, kanji flutuando
- Mini player que acompanha a rolagem quando o vídeo do topo sai da tela
- Respeita a opção "reduzir movimento" do aparelho

## Rodar no computador

Precisa do Node 22 ou mais novo.

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (termina em `/landing-page-yan/`).

Outros comandos:

| Comando | Para quê |
| --- | --- |
| `npm test` | testes automáticos (modo observação) |
| `npx vitest run` | testes automáticos uma vez |
| `npm run build` | gera a versão final em `dist/` |
| `npm run preview` | abre a versão final localmente |

## Links e conteúdo

| O quê | Onde | Situação |
| --- | --- | --- |
| Checkout Kiwify | `CHECKOUT_URL` em [`src/config.ts`](src/config.ts) | configurado |
| Vídeo de apresentação (topo) | `HERO_VIDEO_URL` em [`src/config.ts`](src/config.ts) + capa em `src/assets/hero-poster-*.jpg` | configurado (YouTube, não listado) |
| Vídeo de demonstração | `DEMO_VIDEO_URL` em [`src/config.ts`](src/config.ts) + capa em `src/assets/demo-poster-*.jpg` | configurado (YouTube, não listado) |
| Textos, perguntas e avaliações | [`src/i18n/copy.ts`](src/i18n/copy.ts) | textos do protótipo |
| Nomes dos alunos nas avaliações | `studentName` em [`src/i18n/copy.ts`](src/i18n/copy.ts) | pendente |

- **Checkout:** o botão "Adquira já" só vira link com um endereço completo começando com `https://`.
- **Vídeos:** aceita o link de compartilhar do YouTube, Google Drive ou Vimeo
  (conversão em [`src/lib/video.ts`](src/lib/video.ts)). Recomendado: YouTube como **"Não listado"**
  ("Privado" não toca no site). No Drive, o arquivo precisa estar como "Qualquer pessoa com o link – Leitor",
  e ele não é feito para muito tráfego.
- **YouTube toca com um toque só, com som:** o player carrega depois do toque e recebe o comando de tocar
  pela API do YouTube ([`src/lib/youtube.ts`](src/lib/youtube.ts)). No iPhone/iPad, que só liberam som se o
  comando vier do próprio toque, o player carrega antes, escondido sob a capa (mesma técnica do
  [lite-youtube-embed](https://github.com/paulirish/lite-youtube-embed)). A legenda automática do YouTube
  começa desligada porque os vídeos já têm legenda gravada. A barra de controles do YouTube fica escondida
  (`controls=0` em [`src/lib/video.ts`](src/lib/video.ts)); tocar no vídeo pausa e volta a tocar. O título e
  a logo do YouTube não dá para esconder: o YouTube não permite.
- **Vídeo de apresentação começa sozinho:** depois que a página carrega, ele tenta tocar com som. Os
  navegadores só deixam isso quando a pessoa já interagiu com o site (ex.: quem volta ao site); senão o
  vídeo segue sem som, com o selo "Ativar som", e o primeiro toque ou clique em qualquer ponto da página
  liga o som e volta ao início. A capa fica por cima nos primeiros segundos, enquanto o YouTube mostra os
  controles dele. Não começa sozinho para quem ativou "reduzir movimento" no aparelho nem no modo de
  economia de dados (prop `autoplay` do `VideoPlayer`, em [`src/components/Hero.tsx`](src/components/Hero.tsx)).
- **Capas:** ao trocar um vídeo, troque também a capa em `src/assets/` (`hero-poster-*` ou `demo-poster-*`,
  em 640×360 e 1280×720). A do YouTube fica em `https://i.ytimg.com/vi/<ID>/maxresdefault.jpg`.

## Publicação

Cada push na branch `main` roda os testes, gera o build e publica no GitHub Pages
(workflow em [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

## Estrutura

```
src/
  components/   seções da página (Header, Hero, Content, Faq, Reviews, FinalCta, Footer) e peças comuns
  i18n/         textos PT/EN/ES e contexto de idioma
  theme/        tema claro/escuro
  styles/       cores, fontes e animações globais
  config.ts     links do checkout e dos vídeos
```
