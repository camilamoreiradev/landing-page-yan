import { useLayoutEffect, useRef, useState } from 'react'
import { embedMinWidth, frameLayout, toEmbedUrl } from '../lib/video'
import { PlayIcon } from './icons'
import styles from './VideoPlayer.module.css'

/**
 * Player embutido. Se o quadro for mais estreito que `minWidth` (caso do Drive), o player é desenhado
 * no tamanho mínimo e reduzido com transform, para manter o layout completo dele (sem faixa preta
 * nem corte). É sempre o mesmo iframe: mudar de tamanho (hero ↔ mini player) não recarrega o vídeo.
 */
function EmbedFrame({ src, title, minWidth }: { src: string; title: string; minWidth: number }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return
    const measure = () => setBox({ width: el.clientWidth, height: el.clientHeight })
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const layout = frameLayout(box.width, box.height, minWidth)
  return (
    <div ref={boxRef} className={styles.frameBox}>
      <iframe
        className={styles.frame}
        src={src}
        title={title}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        style={layout ? { width: layout.width, height: layout.height, transform: `scale(${layout.scale})` } : undefined}
      />
    </div>
  )
}

export interface Poster {
  src: string
  srcSet?: string
  sizes?: string
}

interface VideoPlayerProps {
  /** Etiqueta do canto quando ainda não há vídeo, ex.: "Vídeo de demonstração" */
  label: string
  /** Nome acessível do botão de play e título do player */
  ariaLabel: string
  size: 'lg' | 'md' | 'sm'
  /** Fundo usado quando não há capa */
  gradient: string
  /** Link de compartilhar do vídeo (Drive, YouTube ou Vimeo). Sem link válido, fica o quadro provisório. */
  videoUrl?: string
  /** Capa mostrada antes do play */
  poster?: Poster
}

const ICON_SIZE = { lg: 30, md: 26, sm: 20 } as const

/**
 * Capa com botão de play que, ao ser tocada, vira o player do vídeo no mesmo lugar.
 * O player só carrega depois do toque, para a página abrir leve. Preenche o contêiner pai.
 */
export function VideoPlayer({ label, ariaLabel, size, gradient, videoUrl = '', poster }: VideoPlayerProps) {
  const embedUrl = toEmbedUrl(videoUrl)
  const [playing, setPlaying] = useState(false)

  if (playing && embedUrl) {
    return <EmbedFrame src={embedUrl} title={ariaLabel} minWidth={embedMinWidth(videoUrl)} />
  }

  const cover = (
    <>
      {poster ? (
        <img className={styles.bg} src={poster.src} srcSet={poster.srcSet} sizes={poster.sizes} alt="" fetchPriority="high" />
      ) : (
        <div className={styles.bg} style={{ background: gradient }} />
      )}
      {poster && <div className={styles.shade} />}
      <div className={styles.center}>
        <span className={`${styles.play} ${styles[size]}`}>
          <PlayIcon size={ICON_SIZE[size]} />
        </span>
      </div>
      {/* Etiqueta "[ ... ]" só no quadro provisório; com vídeo real a capa já diz o que é */}
      {!embedUrl && size !== 'sm' && <span className={`${styles.tag} ${styles[`tag-${size}`]}`}>[ {label} ]</span>}
    </>
  )

  if (embedUrl) {
    return (
      <button type="button" aria-label={ariaLabel} className={`${styles.cover} ${styles.button}`} onClick={() => setPlaying(true)}>
        {cover}
      </button>
    )
  }

  return (
    <div role="img" aria-label={label} className={styles.cover}>
      {cover}
    </div>
  )
}
