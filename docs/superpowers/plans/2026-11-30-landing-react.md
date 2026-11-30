# Landing Preguiça Jiu-Jitsu em React — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Recriar a landing `Main.dc.html` como app React mobile first com animações e publicá-la no GitHub Pages.

**Architecture:** SPA estática de uma página (Vite). Tema via variáveis CSS em `html[data-theme]`, textos num objeto `COPY` servido por contexto React. Animações de rolagem/estado com Motion; animações contínuas em keyframes CSS.

**Tech Stack:** Vite 6+, React 19, TypeScript, CSS Modules, `motion` (Framer Motion), Vitest + @testing-library/react + jsdom, GitHub Actions + Pages.

**Spec:** `docs/superpowers/specs/2026-11-30-landing-react-design.md`
**Referência visual:** `docs/referencia/Main.dc.html` (valores exatos de cor, fonte, espaçamento, raio, sombra).

## Global Constraints

- Cores escuro: bg `#0E0D0C`, bg2 `#1A1815`, surface `#22201C`, text `#F3EEE6`, muted `#B9B0A3`, line `rgba(243,238,230,.14)`, ghost `rgba(243,238,230,.05)`, headerBg `rgba(14,13,12,.78)`.
- Cores claro: bg `#F5F0E8`, bg2 `#E9E1D3`, surface `#FFFFFF`, text `#17140F`, muted `#5C554B`, line `rgba(23,20,15,.14)`, ghost `rgba(23,20,15,.06)`, headerBg `rgba(245,240,232,.82)`.
- Accent `#C8AE86`; accentText = accent no escuro, `#8A6A3A` no claro; texto sobre accent `#15130F`.
- Fontes: Barlow Condensed itálico 700/800/900 (títulos, CTA, números) + Inter 400–700 (texto), Google Fonts.
- Curva padrão `cubic-bezier(.2,.7,.2,1)`, entrada 0,9s, deslocamento 28px; atrasos hero 0 / .12 / .26 / .4 / .55s.
- Textos PT/EN/ES copiados literalmente do `COPY` em `docs/referencia/Main.dc.html`.
- Tema escuro e idioma `pt` por padrão; persistidos em `localStorage` (`pj-theme`, `pj-lang`).
- CSS mobile first: base para 360px, `@media (min-width: 768px)` e `(min-width: 1024px)` para ampliar.
- `vite.config.ts` com `base: '/landing-page-yan/'`.
- Marcadores (checkout, vídeos) só em `src/config.ts`.
- `prefers-reduced-motion: reduce` → sem animações e todo conteúdo visível.

## Review Focus

- Tela de 320–360px: nada transborda na horizontal (sem scroll lateral), cabeçalho numa linha só. → verificado no navegador (Task 5).
- `localStorage` com valor inválido (`pj-lang=fr`, `pj-theme=azul`) → cai para `pt`/`dark`. → teste na Task 2.
- `localStorage` indisponível (lança exceção, ex. Safari privado) → página funciona com padrões. → teste na Task 2.
- Movimento reduzido ligado → nenhum bloco fica preso em `opacity: 0`. → verificado no navegador (Task 5).
- Assets sob o subcaminho `/landing-page-yan/` (favicon, JS, CSS) carregam no Pages. → verificado no build (Task 1) e no site publicado (Task 6).

---

### Task 1: Base do projeto

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html`, `.gitignore`, `public/favicon.svg`, `src/main.tsx`, `src/App.tsx`, `src/config.ts`, `src/styles/global.css`, `src/test/setup.ts`, `docs/referencia/Main.dc.html`, `docs/referencia/README.md`

**Interfaces:**
- Produces: `CHECKOUT_URL: string`, `VIDEO_URL: string` em `src/config.ts`; classes globais nenhuma — tokens CSS `--bg --bg2 --surface --text --muted --line --ghost --header-bg --accent --accent-text --on-accent` sob `html[data-theme="dark"|"light"]`; keyframes `pulse`, `shine`, `drift`, `pin` em `global.css`; `src/test/setup.ts` com mocks de `IntersectionObserver` e `matchMedia`.

- [ ] **Step 1:** `npm create vite@latest . -- --template react-ts`, instalar `motion`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`; `git init` com branch `main`.
- [ ] **Step 2:** Configurar `base`, Vitest (`environment: 'jsdom'`, `setupFiles`), fontes no `index.html` (`lang="pt-BR"`, `data-theme="dark"`, meta viewport, title "Preguiça Jiu-Jitsu"), favicon = SVG do logo.
- [ ] **Step 3:** `global.css` com tokens dos dois temas, reset (`box-sizing`, `margin:0`), `overflow-x: clip` no body, keyframes e bloco `prefers-reduced-motion`.
- [ ] **Step 4:** Copiar `Main.dc.html` e `README.md` do zip para `docs/referencia/`.
- [ ] **Step 5:** Run `npm run build` → sucesso e `dist/index.html` referencia `/landing-page-yan/assets/`.
- [ ] **Step 6:** Commit `chore: base do projeto vite + react`.

### Task 2: Idioma e tema

**Files:**
- Create: `src/i18n/copy.ts`, `src/i18n/LangContext.tsx`, `src/theme/useTheme.ts`, `src/lib/storage.ts`
- Test: `src/i18n/lang.test.tsx`, `src/theme/theme.test.tsx`

**Interfaces:**
- Produces: `type Lang = 'pt'|'en'|'es'`; `COPY: Record<Lang, Copy>` (mesmas chaves do protótipo); `<LangProvider>`; `useLang(): { lang: Lang; setLang(l: Lang): void; c: Copy }` (atualiza `document.documentElement.lang` para `pt-BR`/`en`/`es`); `type Theme = 'dark'|'light'`; `useTheme(): { theme: Theme; toggleTheme(): void }` (escreve `data-theme` no `<html>`); `readStored<T>(key, allowed: readonly T[], fallback: T): T` e `writeStored(key, value)` que nunca lançam.

- [ ] **Step 1: Testes que falham**
  - `troca para EN mostra tagline em inglês`: render de um consumidor com `LangProvider`, clicar `EN` → `getByText('Think less, learn more.')`; `document.documentElement.lang === 'en'`.
  - `idioma salvo inválido cai para pt`: `localStorage.setItem('pj-lang','fr')` → `getByText('Pense menos, aprenda mais.')`.
  - `localStorage que lança não quebra`: `vi.spyOn(Storage.prototype,'getItem').mockImplementation(() => { throw new Error() })` → render sem erro, tema `dark`.
  - `toggleTheme alterna data-theme e persiste`: inicia `dark` → após toggle `document.documentElement.dataset.theme === 'light'` e `localStorage.getItem('pj-theme') === 'light'`.
- [ ] **Step 2:** Run `npx vitest run` → FAIL (módulos inexistentes).
- [ ] **Step 3:** Implementar `storage.ts`, `copy.ts`, `LangContext.tsx`, `useTheme.ts`.
- [ ] **Step 4:** Run `npx vitest run` → PASS.
- [ ] **Step 5:** Commit `feat: idiomas pt/en/es e tema claro/escuro`.

### Task 3: Cabeçalho e hero

**Files:**
- Create: `src/components/Reveal.tsx`, `src/components/CtaButton.tsx(+.module.css)`, `src/components/VideoPlaceholder.tsx(+.module.css)`, `src/components/Header.tsx(+.module.css)`, `src/components/Hero.tsx(+.module.css)`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useLang`, `useTheme`, `CHECKOUT_URL`, `VIDEO_URL`.
- Produces: `<Reveal delay?: number as?: 'div'|'article'|'figure'>` (motion `whileInView`, `viewport={{ once: true, amount: 0.2 }}`, y 28→0, opacity 0→1; sem animação se `useReducedMotion()`); `<CtaButton>` (link `CHECKOUT_URL`, texto `c.cta` + seta, brilho `shine`); `<VideoPlaceholder label: string size: 'lg'|'md'|'sm' gradient: string>` (botão play com `pulse`).

- [ ] **Step 1:** `Header`: logo SVG + "Preguiça / Jiu-Jitsu", grupo PT/EN/ES (`aria-pressed`), botão de tema (sol no escuro, lua no claro, `aria-label={c.themeLabel}`); sticky com blur. Base: botões de idioma 36×32, fonte do logo 18px; `≥768px`: 44×36 e 22px como no protótipo.
- [ ] **Step 2:** `Hero`: kanji 柔術 (`drift`, 120px no celular → 220px no desktop), vídeo 16:9 com raio 18px; `IntersectionObserver` (threshold .15) fixa o player quando o hero sai pelo topo; fechado volta a aparecer só depois que o hero reaparecer. Posição fixa: celular `bottom:16px; right:16px; width:55vw`; `≥768px` `top:84px; right:24px; width:min(400px, calc(100vw - 48px))`; entrada com `pin`. Título `clamp(56px, 9vw, 120px)` (celular `clamp(44px, 13vw, 56px)`), tagline, CTA, aviso Kiwify, cada um com o atraso do Global Constraints.
- [ ] **Step 3:** Run `npx vitest run && npm run build` → PASS.
- [ ] **Step 4:** Commit `feat: cabeçalho e hero com mini player`.

### Task 4: Seções de conteúdo

**Files:**
- Create: `src/components/Divider.tsx`, `src/components/SectionTitle.tsx`, `src/components/Content.tsx`, `src/components/Faq.tsx`, `src/components/Reviews.tsx`, `src/components/FinalCta.tsx`, `src/components/Footer.tsx` (+ `.module.css` onde houver estilo)
- Modify: `src/App.tsx`
- Test: `src/components/Faq.test.tsx`

**Interfaces:**
- Consumes: `Reveal`, `CtaButton`, `VideoPlaceholder`, `useLang`.
- Produces: `<Divider variant: 'a'|'b' fill: 'bg'|'bg2'>` (paths serrilhados do protótipo, `top:-59px`).

- [ ] **Step 1: Teste que falha** `Faq.test.tsx`: primeiro item aberto ao carregar (`aria-expanded="true"`); clicar no segundo abre o segundo e fecha o primeiro; clicar de novo no segundo fecha todos.
- [ ] **Step 2:** Run `npx vitest run src/components/Faq.test.tsx` → FAIL.
- [ ] **Step 3:** `Faq` com `AnimatePresence` animando `height: 0 → auto`, ícone + gira 45° e ganha fundo accent.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** `Content` (módulos em coluna no celular, lado a lado `≥768px`, itens 01–04 entrando escalonados), vídeo demo 4:3 no celular → 21:9 `≥768px`; `Reviews` (grid 1 coluna → `repeat(auto-fit,minmax(260px,1fr))`, hover sobe 4px); `FinalCta`; `Footer` (`© 2026 Preguiça Jiu-Jitsu` + `c.footer`). Fundo alternado bg/bg2 com `Divider` como no protótipo.
- [ ] **Step 6:** Run `npx vitest run && npm run build` → PASS.
- [ ] **Step 7:** Commit `feat: conteúdo, faq, avaliações e cta final`.

### Task 5: Verificação visual

- [ ] **Step 1:** `npm run dev` pelo preview; conferir em 375×812 e desktop: tema claro/escuro, PT/EN/ES, FAQ, mini player (rolar, fechar, voltar), `document.documentElement.scrollWidth <= innerWidth` em 360px.
- [ ] **Step 2:** Emular `prefers-reduced-motion` e confirmar que todo o conteúdo aparece.
- [ ] **Step 3:** Corrigir o que divergir da referência; commit `fix: ajustes visuais`.

### Task 6: GitHub e Pages

**Files:**
- Create: `.github/workflows/deploy.yml`, `README.md`

- [ ] **Step 1:** Workflow: on push `main` + `workflow_dispatch`; `actions/checkout`, `actions/setup-node` (22, cache npm), `npm ci`, `npm test -- --run`, `npm run build`, `actions/upload-pages-artifact` (`dist`), `actions/deploy-pages`; permissões `pages: write`, `id-token: write`.
- [ ] **Step 2:** README em pt-BR: como rodar, onde trocar `CHECKOUT_URL`/vídeos, link do site.
- [ ] **Step 3:** `gh repo create camilamoreiradev/landing-page-yan --public --source . --push`; habilitar Pages com `build_type=workflow` (`gh api -X POST repos/camilamoreiradev/landing-page-yan/pages -f build_type=workflow`).
- [ ] **Step 4:** Acompanhar o run (`gh run watch`) → sucesso; abrir `https://camilamoreiradev.github.io/landing-page-yan/` e confirmar que JS/CSS/favicon carregam sem 404.
