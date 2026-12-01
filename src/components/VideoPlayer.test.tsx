import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi, type Mock } from 'vitest'
import { PREVIEW_REVEAL_DELAY, VideoPlayer } from './VideoPlayer'

const YT_LINK = 'https://youtu.be/7cZmrHpubBA'

type Events = Record<string, ((e: { target: unknown; data?: number }) => void) | undefined>

/** API do YouTube de mentira: registra cada player criado e avisa "pronto" logo em seguida. */
function fakeYouTubeApi() {
  type Fake = { iframe: HTMLIFrameElement; playVideo: Mock; unMute: Mock; seekTo: Mock; setOption: Mock }
  const players: (Fake & { emit: (event: string, data?: number) => void })[] = []
  class Player {
    playVideo = vi.fn()
    unMute = vi.fn()
    seekTo = vi.fn()
    setOption = vi.fn()
    getOptions = () => ['captions']
    constructor(iframe: HTMLIFrameElement, opts: { events: Events }) {
      const emit = (event: string, data?: number) => act(() => opts.events[event]?.({ target: this, data }))
      players.push({ iframe, playVideo: this.playVideo, unMute: this.unMute, seekTo: this.seekTo, setOption: this.setOption, emit })
      queueMicrotask(() => opts.events.onReady?.({ target: this }))
    }
  }
  vi.stubGlobal('YT', { Player })
  return players
}

/** Navegador do iPhone (Safari e os apps que abrem links dentro deles, como WhatsApp e Instagram) */
function onIPhone() {
  vi.spyOn(navigator, 'vendor', 'get').mockReturnValue('Apple Computer, Inc.')
  vi.spyOn(navigator, 'platform', 'get').mockReturnValue('iPhone')
}

const renderPlayer = (videoUrl: string, autoplay = false) =>
  render(
    <div style={{ position: 'relative' }}>
      <VideoPlayer
        label="Vídeo"
        ariaLabel="Assistir vídeo"
        size="lg"
        gradient="#000"
        videoUrl={videoUrl}
        autoplay={autoplay}
        unmuteLabel="Ativar som"
      />
    </div>,
  )

const YT_PLAYING = 1
const YT_ENDED = 0

/** O vídeo começou a tocar e passou o tempo até os controles do YouTube sumirem */
function previewStarts(player: { emit: (event: string, data?: number) => void }) {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  try {
    player.emit('onStateChange', YT_PLAYING)
    act(() => vi.advanceTimersByTime(PREVIEW_REVEAL_DELAY))
  } finally {
    vi.useRealTimers()
  }
}

const playButton = () => screen.getByRole('button', { name: 'Assistir vídeo' })
const iframe = () => document.querySelector('iframe')

describe('VideoPlayer com YouTube', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('tocar no play abre o player do YouTube já tocando', async () => {
    const players = fakeYouTubeApi()
    renderPlayer(YT_LINK)
    expect(iframe()).toBeNull() // página leve: o player só carrega depois do toque

    fireEvent.click(playButton())
    const src = new URL(iframe()!.src)
    expect(src.origin + src.pathname).toBe('https://www.youtube.com/embed/7cZmrHpubBA')
    expect(src.searchParams.get('autoplay')).toBe('1')
    expect(src.searchParams.get('enablejsapi')).toBe('1')
    expect(src.searchParams.get('playsinline')).toBe('1')
    expect(src.searchParams.get('origin')).toBe(location.origin)

    // e ainda manda tocar pela API do YouTube (o autoplay sozinho falha em alguns celulares)
    await waitFor(() => expect(players[0]?.playVideo).toHaveBeenCalled())
    expect(players[0].iframe).toBe(iframe())
  })

  it('legenda automática do YouTube começa desligada (os vídeos já têm legenda gravada)', async () => {
    const players = fakeYouTubeApi()
    renderPlayer(YT_LINK)
    fireEvent.click(playButton())
    await waitFor(() => expect(players[0]?.playVideo).toHaveBeenCalled())

    players[0].emit('onApiChange') // o player carregou as legendas
    expect(players[0].setOption).toHaveBeenCalledWith('captions', 'track', {})

    // se a pessoa ligar pelo botão CC do player, continua ligada
    players[0].emit('onApiChange')
    players[0].emit('onStateChange', 1)
    expect(players[0].setOption).toHaveBeenCalledTimes(1)
  })

  it('no iPhone o player fica pronto escondido e toca com som no primeiro toque', async () => {
    onIPhone()
    const players = fakeYouTubeApi()
    renderPlayer(YT_LINK)

    const frame = iframe()!
    expect(frame).not.toBeVisible()
    expect(new URL(frame.src).searchParams.get('autoplay')).toBeNull()
    await waitFor(() => expect(players).toHaveLength(1))
    await act(async () => {}) // "pronto"

    fireEvent.click(playButton())
    // o Safari só deixa tocar com som se o comando sair dentro do próprio toque
    expect(players[0].playVideo).toHaveBeenCalledTimes(1)
    expect(iframe()).toBe(frame)
    expect(frame).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Assistir vídeo' })).toBeNull()
  })

  it('no iPhone, se o YouTube ainda não carregou, o toque mostra o player dele', () => {
    onIPhone()
    renderPlayer(YT_LINK)
    fireEvent.click(playButton())
    expect(iframe()).toBeVisible()
  })
})

describe('VideoPlayer com início automático (vídeo de apresentação)', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const unmuteButton = () => screen.queryByRole('button', { name: 'Ativar som' })

  it('começa sozinho, sem som (os navegadores só permitem assim), e mostra "Ativar som"', async () => {
    const players = fakeYouTubeApi()
    renderPlayer(YT_LINK, true)

    const src = new URL(iframe()!.src)
    expect(src.searchParams.get('autoplay')).toBe('1')
    expect(src.searchParams.get('mute')).toBe('1')
    await waitFor(() => expect(players[0]?.playVideo).toHaveBeenCalled())

    // a capa fica por cima até o vídeo começar de fato e os controles do YouTube sumirem
    expect(playButton()).toBeInTheDocument()
    previewStarts(players[0])
    expect(screen.queryByRole('button', { name: 'Assistir vídeo' })).toBeNull()
    expect(unmuteButton()).toBeInTheDocument()
    expect(iframe()).toBeVisible()
  })

  it('"Ativar som" liga o som e volta ao início, no mesmo player', async () => {
    const players = fakeYouTubeApi()
    renderPlayer(YT_LINK, true)
    const frame = iframe()
    await waitFor(() => expect(players).toHaveLength(1))
    await act(async () => {})
    previewStarts(players[0])

    fireEvent.click(unmuteButton()!)
    // tudo dentro do toque: é o que libera o som no iPhone
    expect(players[0].unMute).toHaveBeenCalled()
    expect(players[0].seekTo).toHaveBeenCalledWith(0, true)
    expect(players[0].playVideo).toHaveBeenCalledTimes(2)
    expect(unmuteButton()).toBeNull()
    expect(iframe()).toBe(frame)
  })

  it('se o navegador não deixar começar sozinho, a capa continua e o toque toca com som', async () => {
    const players = fakeYouTubeApi()
    renderPlayer(YT_LINK, true)
    await waitFor(() => expect(players).toHaveLength(1))
    await act(async () => {})

    fireEvent.click(playButton())
    expect(players[0].unMute).toHaveBeenCalled()
    expect(players[0].playVideo).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole('button', { name: 'Assistir vídeo' })).toBeNull()
  })

  it('a prévia sem som terminou: volta a capa', async () => {
    const players = fakeYouTubeApi()
    renderPlayer(YT_LINK, true)
    await waitFor(() => expect(players).toHaveLength(1))
    previewStarts(players[0])
    players[0].emit('onStateChange', YT_ENDED)
    expect(playButton()).toBeInTheDocument()
    expect(unmuteButton()).toBeNull()
  })

  it('não começa sozinho para quem pediu menos movimento no aparelho', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }))
    renderPlayer(YT_LINK, true)
    expect(iframe()).toBeNull()
    expect(playButton()).toBeInTheDocument()
  })

  it('não começa sozinho no modo de economia de dados', () => {
    Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true })
    try {
      renderPlayer(YT_LINK, true)
      expect(iframe()).toBeNull()
    } finally {
      delete (navigator as Navigator & { connection?: unknown }).connection
    }
  })
})

describe('VideoPlayer com Google Drive', () => {
  it('tocar no play abre o player do Drive', () => {
    renderPlayer('https://drive.google.com/file/d/abc123/view?usp=sharing')
    expect(iframe()).toBeNull()
    fireEvent.click(playButton())
    expect(iframe()).toHaveAttribute('src', 'https://drive.google.com/file/d/abc123/preview')
    expect(iframe()).toBeVisible()
  })
})
