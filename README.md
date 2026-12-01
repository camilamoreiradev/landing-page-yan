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
| Vídeo de apresentação (topo) | `HERO_VIDEO_URL` em [`src/config.ts`](src/config.ts) + capa em `src/assets/hero-poster-*.jpg` | configurado (Google Drive) |
| Vídeo de demonstração | `DEMO_VIDEO_URL` em [`src/config.ts`](src/config.ts) | configurado (Google Drive) |
| Textos, perguntas e avaliações | [`src/i18n/copy.ts`](src/i18n/copy.ts) | textos do protótipo |
| Nomes dos alunos nas avaliações | `studentName` em [`src/i18n/copy.ts`](src/i18n/copy.ts) | pendente |

- **Checkout:** o botão "Adquira já" só vira link com um endereço completo começando com `https://`.
- **Vídeos:** aceita o link de compartilhar do Google Drive, YouTube ou Vimeo
  (conversão em [`src/lib/video.ts`](src/lib/video.ts)). No Drive, o arquivo precisa estar como
  "Qualquer pessoa com o link – Leitor". O player só carrega depois que a pessoa toca no play.
  O Drive não é feito para muito tráfego: para a divulgação, prefira YouTube (não listado) ou Vimeo.
- **Capa do vídeo:** ao trocar o vídeo do topo, troque também `src/assets/hero-poster-640.jpg` e
  `hero-poster-1280.jpg` (um quadro do vídeo em 640×360 e 1280×720).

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
