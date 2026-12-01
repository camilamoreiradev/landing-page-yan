import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi, type Mock } from 'vitest'
import { VideoPlayer } from './VideoPlayer'

const YT_LINK = 'https://youtu.be/7cZmrHpubBA'

type Events = Record<string, ((e: { target: unknown; data?: number }) => void) | undefined>

/** API do YouTube de mentira: registra cada player criado e avisa "pronto" logo em seguida. */
function fakeYouTubeApi() {
  const players: { iframe: HTMLIFrameElement; playVideo: Mock; setOption: Mock; emit: (event: string, data?: number) => void }[] = []
  class Player {
    playVideo = vi.fn()
    setOption = vi.fn()
    getOptions = () => ['captions']
    constructor(iframe: HTMLIFrameElement, opts: { events: Events }) {
      const emit = (event: string, data?: number) => act(() => opts.events[event]?.({ target: this, data }))
      players.push({ iframe, playVideo: this.playVideo, setOption: this.setOption, emit })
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

const renderPlayer = (videoUrl: string) =>
  render(
    <div style={{ position: 'relative' }}>
      <VideoPlayer label="Vídeo" ariaLabel="Assistir vídeo" size="lg" gradient="#000" videoUrl={videoUrl} />
    </div>,
  )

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

describe('VideoPlayer com Google Drive', () => {
  it('tocar no play abre o player do Drive', () => {
    renderPlayer('https://drive.google.com/file/d/abc123/view?usp=sharing')
    expect(iframe()).toBeNull()
    fireEvent.click(playButton())
    expect(iframe()).toHaveAttribute('src', 'https://drive.google.com/file/d/abc123/preview')
    expect(iframe()).toBeVisible()
  })
})
