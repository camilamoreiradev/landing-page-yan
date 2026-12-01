import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLang } from '../i18n/LangContext'
import { CtaButton } from './CtaButton'
import styles from './Hero.module.css'
import { HERO_VIDEO_URL } from '../config'
import poster1280 from '../assets/hero-poster-1280.jpg'
import poster640 from '../assets/hero-poster-640.jpg'
import { CloseIcon, GripIcon } from './icons'
import { useDragPosition } from './useDragPosition'
import { VideoPlayer, type Poster } from './VideoPlayer'

const HERO_GRADIENT = 'radial-gradient(120% 90% at 30% 20%, #3a342d 0%, #1b1916 55%, #0c0b0a 100%)'

// Capa do vídeo de apresentação (a mesma do YouTube)
const HERO_POSTER: Poster = {
  src: poster1280,
  srcSet: `${poster640} 640w, ${poster1280} 1280w`,
  sizes: '(min-width: 1024px) 980px, calc(100vw - 40px)',
  priority: true,
}

/** Atraso da animação de entrada (.enter), igual ao ritmo do protótipo. */
const delay = (seconds: number) => ({ '--d': `${seconds}s` }) as CSSProperties

/** Fixa o player quando o hero sai pelo topo; "fechar" vale até o hero voltar a aparecer. */
function useMiniPlayer() {
  const boxRef = useRef<HTMLDivElement>(null)
  const [pinned, setPinned] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  // Muda a cada "fechar": recria o player, o que para o vídeo (não fica áudio tocando escondido)
  const [playerKey, setPlayerKey] = useState(0)

  useEffect(() => {
    const el = boxRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    // A área visível começa abaixo do cabeçalho fixo: o vídeo "some" quando passa por baixo dele
    const headerHeight = document.querySelector('header')?.offsetHeight ?? 0
    const io = new IntersectionObserver(
      ([entry]) => {
        // Fixa quando resta menos de 15% do vídeo à vista e ele saiu por cima (não por baixo)
        const out = entry.intersectionRatio < 0.15 && entry.boundingClientRect.top < headerHeight
        setPinned(out)
        if (!out) setDismissed(false)
      },
      { threshold: [0, 0.15], rootMargin: `-${headerHeight}px 0px 0px 0px` },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const dismiss = () => {
    setDismissed(true)
    setPlayerKey((k) => k + 1)
  }

  return { boxRef, floating: pinned && !dismissed, dismiss, playerKey }
}

export function Hero() {
  const { c } = useLang()
  const { boxRef, floating, dismiss, playerKey } = useMiniPlayer()
  const drag = useDragPosition<HTMLDivElement>(floating)

  return (
    <section id="topo" className={styles.hero}>
      <div className={styles.kanji} aria-hidden="true">
        柔術
      </div>

      {/* Entrada por CSS (.enter), não pelo Motion: aparece mesmo sem o JS de animação e não deixa
          transform no ancestral do mini player fixo. --d é o atraso de cada item. */}
      <div className={styles.inner}>
        <div className={`enter ${styles.playerReveal}`}>
          <div ref={boxRef} className={styles.playerBox}>
            <div
              ref={drag.ref}
              className={`${styles.player} ${floating ? styles.floating : ''} ${drag.dragging ? styles.dragging : ''}`}
              data-pinned={floating}
              style={drag.style}
            >
              {/* Barra do mini player, acima do vídeo para não cobrir os controles do player:
                  segurando ela, a pessoa leva o vídeo para outro lugar da tela */}
              {floating && (
                <div className={styles.bar}>
                  <button type="button" aria-label={c.moveMini} title={c.moveMini} className={styles.handle} {...drag.handleProps}>
                    <GripIcon />
                  </button>
                  <button type="button" onClick={dismiss} aria-label={c.closeMini} className={styles.close}>
                    <CloseIcon />
                  </button>
                </div>
              )}
              {/* Mesmo elemento no hero e no mini player: só o CSS muda, o vídeo segue tocando */}
              <div className={styles.screen}>
                {/* Começa sozinho (com som se o navegador deixar); depois que a pessoa fecha o mini player, não recomeça sozinho */}
                <VideoPlayer
                  key={playerKey}
                  label={c.heroVideo}
                  ariaLabel={c.playHero}
                  size={floating ? 'sm' : 'lg'}
                  gradient={HERO_GRADIENT}
                  videoUrl={HERO_VIDEO_URL}
                  poster={HERO_POSTER}
                  autoplay={playerKey === 0}
                  unmuteLabel={c.unmute}
                />
              </div>
            </div>
          </div>
        </div>

        <h1 className={`enter ${styles.title}`} style={delay(0.12)}>
          Preguiça <span className={styles.nowrap}>Jiu-Jitsu</span>
        </h1>
        <p className={`enter ${styles.tagline}`} style={delay(0.26)}>
          {c.tagline}
        </p>
        <div className={`enter ${styles.ctaWrap}`} style={delay(0.4)}>
          <CtaButton />
        </div>
        <p className={`enter ${styles.safe}`} style={delay(0.55)}>
          {c.safe}
        </p>
      </div>
    </section>
  )
}
