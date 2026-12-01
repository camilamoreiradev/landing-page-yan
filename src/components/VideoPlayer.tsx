import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { embedMinWidth, frameLayout, toEmbedUrl } from '../lib/video'
import { allowsAutoplay, captionsOff, loadYouTubeApi, needsPreparedPlayer, type YouTubePlayer } from '../lib/youtube'
import { PlayIcon, SoundOffIcon } from './icons'
import styles from './VideoPlayer.module.css'

/**
 * Player embutido. Se o quadro for mais estreito que `minWidth` (caso do Drive), o player é desenhado
 * no tamanho mínimo e reduzido com transform, para manter o layout completo dele (sem faixa preta
 * nem corte). É sempre o mesmo iframe: mudar de tamanho (hero ↔ mini player) não recarrega o vídeo.
 */
function EmbedFrame({
  src,
  title,
  minWidth,
  frameRef,
  hidden,
}: {
  src: string
  title: string
  minWidth: number
  frameRef: RefObject<HTMLIFrameElement | null>
  /** Carregado, mas ainda escondido sob a capa (iPhone, ver needsPreparedPlayer) */
  hidden: boolean
}) {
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
    <div ref={boxRef} className={styles.frameBox} style={hidden ? { visibility: 'hidden' } : undefined}>
      <iframe
        ref={frameRef}
        className={styles.frame}
        src={src}
        title={title}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        // o YouTube recusa tocar (erro 153) se não souber de qual site vem o pedido
        referrerPolicy="strict-origin-when-cross-origin"
        style={layout ? { width: layout.width, height: layout.height, transform: `scale(${layout.scale})` } : undefined}
      />
    </div>
  )
}

export interface Poster {
  src: string
  srcSet?: string
  sizes?: string
  /** Capa visível ao abrir a página (carrega primeiro); as demais carregam ao chegar perto */
  priority?: boolean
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
  /**
   * YouTube: começa sozinho depois que a página carrega. Tenta com som; se o navegador não deixar (ele só
   * deixa depois de a pessoa interagir com a página), segue sem som e o som liga no primeiro toque na página.
   */
  autoplay?: boolean
  /** Texto do botão que liga o som da prévia, ex.: "Ativar som" */
  unmuteLabel?: string
}

const ICON_SIZE = { lg: 30, md: 26, sm: 20 } as const

// Estados do player do YouTube (onStateChange)
const YT_ENDED = 0
const YT_PLAYING = 1
const YT_PAUSED = 2

/** Tempo para ver se o navegador aceitou o som sozinho (se recusar, ele pausa o vídeo) */
export const SOUND_CHECK_DELAY = 1500

/**
 * O YouTube mostra os controles dele (título, botões, barra) nos primeiros segundos de vídeo. Na prévia sem
 * som, a capa só sai depois que eles somem, para o vídeo aparecer limpo, só com o selo "Ativar som".
 */
export const PREVIEW_REVEAL_DELAY = 4000

/**
 * Como o player do YouTube começou:
 * - prepared: carregado escondido sob a capa, esperando o toque (iPhone/iPad, ver needsPreparedPlayer)
 * - preview: tocando sozinho sem som, até a pessoa ativar o som
 * - tap: carregado depois do toque, já tocando
 */
type Start = 'prepared' | 'preview' | 'tap'

interface YouTubeCallbacks {
  onReady: (player: YouTubePlayer) => void
  onState: (state: number) => void
}

/** Liga o iframe do YouTube à API dele, para a página poder mandar tocar, ligar o som etc. */
function useYouTubeControl(frameRef: RefObject<HTMLIFrameElement | null>, enabled: boolean, callbacks: YouTubeCallbacks) {
  const player = useRef<YouTubePlayer | null>(null)
  // sempre a versão mais recente das funções, sem recriar o player
  const latest = useRef(callbacks)
  useLayoutEffect(() => {
    latest.current = callbacks
  })

  useEffect(() => {
    const frame = frameRef.current
    if (!enabled || !frame) return
    let active = true
    loadYouTubeApi()
      .then((YT) => {
        if (!active || !frame.isConnected) return
        // Legenda automática começa desligada, uma vez só: se a pessoa ligar no botão CC, fica ligada
        let captionsHandled = false
        const handleCaptions = ({ target }: { target: YouTubePlayer }) => {
          if (!captionsHandled) captionsHandled = captionsOff(target)
        }
        new YT.Player(frame, {
          events: {
            onReady: (event) => {
              if (!active) return
              player.current = event.target
              latest.current.onReady(event.target)
              handleCaptions(event)
            },
            // as legendas carregam quando o vídeo começa
            onApiChange: handleCaptions,
            onStateChange: (event) => {
              handleCaptions(event)
              if (active && event.data !== undefined) latest.current.onState(event.data)
            },
          },
        })
      })
      // sem a API, o player do YouTube continua funcionando pelo botão de play dele
      .catch(() => {})
    return () => {
      active = false
      player.current = null
    }
  }, [frameRef, enabled])

  return player
}

/** Endereço do player do YouTube conforme o jeito de começar */
function youTubeSrc(embedUrl: string, start: Start) {
  const autoplay = { prepared: '', preview: '&autoplay=1&mute=1', tap: '&autoplay=1' }[start]
  return `${embedUrl}&origin=${encodeURIComponent(location.origin)}${autoplay}`
}

/**
 * Capa com botão de play que, ao ser tocada, vira o player do vídeo no mesmo lugar, já tocando.
 * O player só carrega depois do toque, para a página abrir leve. Exceções, só com YouTube:
 * - `autoplay`: o vídeo começa sozinho sem som e mostra "Ativar som" (o som liga e o vídeo volta ao início);
 * - iPhone/iPad: o player carrega antes, escondido sob a capa, porque lá o som só é liberado se o
 *   comando sair do próprio toque.
 * Preenche o contêiner pai.
 */
export function VideoPlayer({
  label,
  ariaLabel,
  size,
  gradient,
  videoUrl = '',
  poster,
  autoplay = false,
  unmuteLabel = '',
}: VideoPlayerProps) {
  const embedUrl = toEmbedUrl(videoUrl)
  const isYouTube = embedUrl?.startsWith('https://www.youtube.com/embed/') ?? false
  // Sem prévia para quem pediu menos movimento ou está economizando dados
  const [canPreview] = useState(() => isYouTube && autoplay && allowsAutoplay())
  const [start, setStart] = useState<Start | null>(() => (isYouTube && !canPreview && needsPreparedPlayer() ? 'prepared' : null))
  const [phase, setPhase] = useState<'cover' | 'preview' | 'playing'>('cover')
  const frameRef = useRef<HTMLIFrameElement>(null)
  const revealTimer = useRef<number | undefined>(undefined)
  const soundTimer = useRef<number | undefined>(undefined)
  // Som da prévia: 'muted' (sem som), 'trying' (testando se o navegador aceita), 'on' (com som)
  const sound = useRef<'muted' | 'trying' | 'on'>('muted')
  // O foco só vai para o player quando a pessoa tocou nele, não quando o som ligou sozinho
  const focusPlayer = useRef(false)
  useEffect(
    () => () => {
      window.clearTimeout(revealTimer.current)
      window.clearTimeout(soundTimer.current)
    },
    [],
  )

  // A prévia começa depois que a página terminou de carregar, para não disputar a rede com a capa e o texto
  useEffect(() => {
    if (!canPreview) return
    const begin = () => setStart((current) => current ?? 'preview')
    if (document.readyState === 'complete') {
      begin()
      return
    }
    window.addEventListener('load', begin, { once: true })
    return () => window.removeEventListener('load', begin)
  }, [canPreview])

  const youtube = useYouTubeControl(frameRef, isYouTube && start !== null, {
    onReady: (player) => {
      if (start === 'prepared') return
      // tocou antes de o player ficar pronto: já começa com som
      if (start === 'preview' && phase === 'playing') player.unMute()
      // o autoplay do endereço sozinho falha em alguns celulares
      player.playVideo()
    },
    onState: (state) => {
      if (start !== 'preview') return
      const player = youtube.current
      // Primeira vez tocando: tenta ligar o som sem esperar o toque
      if (state === YT_PLAYING && player && sound.current === 'muted' && soundTimer.current === undefined) {
        sound.current = 'trying'
        player.unMute()
        soundTimer.current = window.setTimeout(() => {
          if (sound.current !== 'trying') return
          if (youtube.current?.isMuted()) {
            sound.current = 'muted'
            return
          }
          // o navegador aceitou: o vídeo aparece já com som, sem o selo "Ativar som"
          sound.current = 'on'
          window.clearTimeout(revealTimer.current)
          setPhase('playing')
        }, SOUND_CHECK_DELAY)
      }
      // O navegador recusou o som e pausou o vídeo: volta a tocar sem som
      if (state === YT_PAUSED && player && sound.current === 'trying') {
        sound.current = 'muted'
        player.mute()
        player.playVideo()
        return
      }
      // a capa sai um pouco depois de a prévia começar de fato; se a prévia terminar sem som, a capa volta
      if (state === YT_PLAYING && revealTimer.current === undefined) {
        revealTimer.current = window.setTimeout(() => setPhase((p) => (p === 'cover' ? 'preview' : p)), PREVIEW_REVEAL_DELAY)
      }
      if (state === YT_ENDED) setPhase((p) => (p === 'preview' ? 'cover' : p))
    },
  })

  // A capa (com o foco) some ao tocar: o foco passa para o player, para quem navega pelo teclado
  useEffect(() => {
    if (phase === 'playing' && focusPlayer.current) frameRef.current?.focus({ preventScroll: true })
  }, [phase])

  /** Liga o som da prévia e volta ao início. Precisa rodar dentro de um toque: é o que libera o som. */
  const soundOn = (player: YouTubePlayer) => {
    sound.current = 'on'
    window.clearTimeout(soundTimer.current)
    player.unMute()
    player.seekTo(0, true)
  }

  const play = () => {
    const player = youtube.current
    if (player && start === 'preview' && sound.current !== 'on') soundOn(player)
    focusPlayer.current = true
    if (player && start !== 'tap') player.playVideo()
    if (start === null) setStart('tap')
    setPhase('playing')
  }

  // Prévia sem som: o primeiro toque ou clique em qualquer ponto da página já liga o som
  useEffect(() => {
    if (start !== 'preview') return
    const onClick = () => {
      const player = youtube.current
      if (!player || sound.current === 'on') return
      soundOn(player)
      player.playVideo()
      window.clearTimeout(revealTimer.current)
      setPhase((p) => (p === 'playing' ? p : 'playing'))
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [start, youtube])

  const cover = (
    <>
      {poster ? (
        <img
          className={styles.bg}
          src={poster.src}
          srcSet={poster.srcSet}
          sizes={poster.sizes}
          alt=""
          fetchPriority={poster.priority ? 'high' : 'auto'}
          loading={poster.priority ? 'eager' : 'lazy'}
        />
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

  if (!embedUrl) {
    return (
      <div role="img" aria-label={label} className={styles.cover}>
        {cover}
      </div>
    )
  }

  const frameSrc = start && (isYouTube ? youTubeSrc(embedUrl, start) : embedUrl)

  // Sempre na mesma ordem (player, capa, botão de som): o player nunca é recriado
  return (
    <>
      {frameSrc && (
        <EmbedFrame
          src={frameSrc}
          title={ariaLabel}
          minWidth={embedMinWidth(videoUrl)}
          frameRef={frameRef}
          hidden={start === 'prepared' && phase === 'cover'}
        />
      )}
      {phase === 'cover' && (
        <button type="button" aria-label={ariaLabel} className={`${styles.cover} ${styles.button}`} onClick={play}>
          {cover}
        </button>
      )}
      {/* Prévia sem som: tocar em qualquer ponto do vídeo liga o som */}
      {phase === 'preview' && (
        <button type="button" className={`${styles.unmute} ${styles[`unmute-${size}`]}`} onClick={play}>
          <span className={styles.unmuteBadge}>
            <SoundOffIcon />
            {unmuteLabel}
          </span>
        </button>
      )}
    </>
  )
}
