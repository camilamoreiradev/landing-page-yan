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

## Antes de divulgar: troque os marcadores

| O quê | Onde |
| --- | --- |
| Link do checkout Kiwify | `CHECKOUT_URL` em [`src/config.ts`](src/config.ts) |
| Link/embed dos vídeos | `VIDEO_URL` em [`src/config.ts`](src/config.ts) e o componente [`VideoPlaceholder`](src/components/VideoPlaceholder.tsx) |
| Textos, perguntas e avaliações | [`src/i18n/copy.ts`](src/i18n/copy.ts) |
| Nomes dos alunos nas avaliações | `studentName` em [`src/i18n/copy.ts`](src/i18n/copy.ts) |

O botão "Adquira já" só vira link quando `CHECKOUT_URL` for um endereço completo começando com `https://`.
Enquanto estiver com o marcador `[LINK DO CHECKOUT KIWIFY]`, ele não navega (nem em nova aba).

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
