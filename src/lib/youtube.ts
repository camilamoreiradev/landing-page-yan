/** O mínimo da API de iframes do YouTube que a página usa */
export interface YouTubePlayer {
  playVideo(): void
  unMute(): void
  mute(): void
  isMuted(): boolean
  seekTo(seconds: number, allowSeekAhead: boolean): void
  /** Módulos carregados no player, ex.: ['captions'] */
  getOptions?(): string[]
  setOption?(module: string, option: string, value: unknown): void
}

type PlayerEvent = (event: { target: YouTubePlayer; data?: number }) => void

interface YouTubeApi {
  Player: new (
    iframe: HTMLIFrameElement,
    options: { events: { onReady?: PlayerEvent; onApiChange?: PlayerEvent; onStateChange?: PlayerEvent } },
  ) => YouTubePlayer
}

/**
 * Desliga a legenda automática do YouTube, que cobriria a legenda já gravada nos vídeos. O botão CC do
 * player continua funcionando. Devolve false se as legendas ainda não carregaram (tentar de novo depois).
 */
export function captionsOff(player: YouTubePlayer): boolean {
  try {
    if (!player.getOptions?.().includes('captions')) return false
    player.setOption?.('captions', 'track', {})
  } catch {
    // opção pouco documentada do YouTube: se mudar, a legenda só continua como o YouTube decidir
  }
  return true
}

type YouTubeWindow = Window & { YT?: YouTubeApi; onYouTubeIframeAPIReady?: () => void }

let loading: Promise<YouTubeApi> | null = null

/** Carrega a API de iframes do YouTube uma vez só (https://developers.google.com/youtube/iframe_api_reference). */
export function loadYouTubeApi(): Promise<YouTubeApi> {
  const w = window as YouTubeWindow
  if (w.YT?.Player) return Promise.resolve(w.YT)
  if (loading) return loading

  loading = new Promise<YouTubeApi>((resolve, reject) => {
    const previous = w.onYouTubeIframeAPIReady
    w.onYouTubeIframeAPIReady = () => {
      previous?.()
      resolve(w.YT!)
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = () => {
      loading = null
      script.remove()
      reject(new Error('API do YouTube não carregou'))
    }
    document.head.append(script)
  })
  return loading
}

/**
 * iPhone e iPad (Safari e os navegadores dentro de apps, como WhatsApp e Instagram): só tocam vídeo com som
 * se o comando sair do próprio toque. Por isso lá o player do YouTube é carregado antes, escondido sob a capa.
 * Mesma regra do lite-youtube-embed (https://github.com/paulirish/lite-youtube-embed). O iPad pode se
 * apresentar como Mac; o que o diferencia é a tela de toque.
 */
export function needsPreparedPlayer(): boolean {
  const { vendor, userAgent, platform, maxTouchPoints } = navigator
  return (
    vendor.includes('Apple') &&
    !/CriOS|FxiOS|EdgiOS/.test(userAgent) &&
    (/^iP/.test(platform) || (platform === 'MacIntel' && maxTouchPoints > 1))
  )
}

/**
 * Pode começar um vídeo sozinho? Não para quem pediu menos movimento no aparelho, nem no modo de
 * economia de dados (vídeo gasta o pacote de internet do celular).
 */
export function allowsAutoplay(): boolean {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ?? false
  return !reduceMotion && !saveData
}
