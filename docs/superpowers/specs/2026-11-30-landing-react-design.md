# Landing Preguiça Jiu-Jitsu em React — design

## Intenção

Transformar o protótipo exportado (`Landing — Preguiça Jiu-Jitsu-html.zip`, arquivo `Main.dc.html`)
numa landing page React de verdade, **mobile first**, com animações, fiel ao estilo original.
Objetivo imediato: publicar num endereço gratuito para a Camila ver como ficou.

## Metas

- Mesmo visual do protótipo: paleta escura `#0E0D0C` / `#1A1815` / `#22201C`, destaque areia `#C8AE86`,
  tema claro equivalente, Barlow Condensed itálica (títulos) + Inter (texto), divisórias serrilhadas
  entre seções, kanji 柔術 ao fundo.
- Mesmas seções e conteúdo: cabeçalho (logo, PT/EN/ES, tema claro/escuro), hero com vídeo + mini player
  flutuante ao rolar, Conteúdo (módulos Passagem e Guarda + vídeo demo), FAQ em acordeão, Avaliações (3),
  CTA final, rodapé.
- Textos nos três idiomas, exatamente como no protótipo.
- Mobile first: CSS escrito para celular (360px) e ampliado com `min-width` para tablet e desktop.
- Animações: entrada escalonada do hero, revelar ao rolar (funcionando em todos os navegadores, não só
  Chrome), pulso no botão play, brilho no CTA, kanji flutuando, acordeão com altura animada,
  mini player entrando suave, cards subindo no hover.
- Respeitar `prefers-reduced-motion`.
- Repositório público `camilamoreiradev/landing-page-yan` + deploy automático no GitHub Pages.

## Não-metas

- Vídeos reais, link real do checkout Kiwify, nomes reais de alunos: continuam como marcadores
  (`[LINK DO CHECKOUT KIWIFY]` etc.), concentrados num único arquivo de configuração para trocar depois.
- Domínio próprio, analytics, pixel, SEO avançado.
- Seções novas que não existem no protótipo.

## Anti-metas

- Ficar com cara de template genérico ou mudar a identidade visual.
- Animações pesadas que travem o celular ou atrasem o carregamento.
- Mini player cobrindo o conteúdo no celular.

## Restrições

- GitHub Pages grátis exige repositório público (escolha da Camila: público).
- Site servido em subcaminho: `https://camilamoreiradev.github.io/landing-page-yan/` → `base` do Vite.

## Abordagens

1. **Vite + React + TypeScript + CSS Modules + Motion (Framer Motion)** — escolhida.
   Motion resolve revelar ao rolar, acordeão com altura animada e mini player com poucas linhas;
   CSS puro cuida das animações contínuas (pulso, brilho, kanji). Build estático, ideal para Pages.
2. Vite + React + Tailwind + CSS puro com IntersectionObserver — mais leve em dependências, mas
   animar altura do acordeão e a transição do mini player à mão dá mais código e fica menos suave.
3. Next.js com export estático — pesado demais para uma página única, sem ganho aqui.

## Decisões de construção (chamadas do Claude)

- Tokens de tema como variáveis CSS em `[data-theme="dark|light"]` no `<html>`; tema e idioma
  salvos no `localStorage`; tema escuro por padrão; atributo `lang` do `<html>` acompanha o idioma.
- Textos num objeto `copy` (pt/en/es) + contexto React simples, sem biblioteca de i18n.
- Mini player: no desktop, canto superior direito (como no protótipo, até 400px); no celular,
  canto inferior direito com ~55% da largura, para não cobrir o conteúdo. Botão de fechar.
- Cabeçalho compacto no celular (botões de idioma menores) para caber em 360px sem quebrar linha.
- Protótipo original guardado em `docs/referencia/` para consulta.
- Testes leves com Vitest + Testing Library: troca de idioma, troca de tema, acordeão do FAQ.
- Deploy via GitHub Actions (`actions/deploy-pages`) a cada push na `main`.

## Fica a critério de quem constrói

- Divisão exata em componentes e nomes de arquivos.
- Ajustes finos de tempo/curva das animações, mantendo o ritmo do protótipo
  (`cubic-bezier(.2,.7,.2,1)`, ~0,9s, atrasos de 0,12–0,55s no hero).
