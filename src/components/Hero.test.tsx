import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LangProvider } from '../i18n/LangContext'
import { Hero } from './Hero'

// Observador controlável: guarda o callback do hero para simular a rolagem.
let heroCallback: IntersectionObserverCallback | null = null

class ControlledObserver {
  constructor(cb: IntersectionObserverCallback) {
    heroCallback = cb
  }
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}

const emit = (entry: Partial<IntersectionObserverEntry>) =>
  act(() => {
    heroCallback?.([entry as IntersectionObserverEntry], {} as IntersectionObserver)
  })

const scrollHero = (visible: boolean) =>
  emit(
    visible
      ? { isIntersecting: true, intersectionRatio: 1, boundingClientRect: { top: 80 } as DOMRect }
      : { isIntersecting: false, intersectionRatio: 0, boundingClientRect: { top: -400 } as DOMRect },
  )

const renderHero = () =>
  render(
    <LangProvider>
      <Hero />
    </LangProvider>,
  )

const closeButton = () => screen.queryByRole('button', { name: 'Fechar mini player' })
const moveHandle = () => screen.getByRole('button', { name: 'Arraste para mover o vídeo' })
const pinnedPlayer = () => document.querySelector('[data-pinned="true"]') as HTMLElement

// O jsdom não calcula layout: simula onde o mini player está na tela (janela do jsdom: 1024×768)
function placeAt(el: HTMLElement, r: { left: number; top: number; width: number; height: number }) {
  el.getBoundingClientRect = () =>
    ({ ...r, x: r.left, y: r.top, right: r.left + r.width, bottom: r.top + r.height, toJSON() {} }) as DOMRect
}

function drag(handle: HTMLElement, from: [number, number], to: [number, number]) {
  fireEvent.pointerDown(handle, { pointerId: 1, button: 0, clientX: from[0], clientY: from[1] })
  fireEvent.pointerMove(handle, { pointerId: 1, clientX: to[0], clientY: to[1] })
  fireEvent.pointerUp(handle, { pointerId: 1, clientX: to[0], clientY: to[1] })
}

describe('Hero', () => {
  beforeEach(() => {
    heroCallback = null
    vi.stubGlobal('IntersectionObserver', ControlledObserver)
  })

  it('mostra título, tagline e CTA', () => {
    renderHero()
    expect(screen.getByRole('heading', { level: 1, name: 'Preguiça Jiu-Jitsu' })).toBeInTheDocument()
    expect(screen.getByText('Pense menos, aprenda mais.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Adquira já/ })).toBeInTheDocument()
  })

  it('título aparece sem depender do JavaScript de animação (entrada só por CSS)', () => {
    renderHero()
    expect(screen.getByRole('heading', { level: 1 }).style.opacity).toBe('')
  })

  it('mini player fixo não fica dentro de elemento movido/apagado pelo Motion', () => {
    renderHero()
    scrollHero(false)
    const player = document.querySelector('[data-pinned="true"]') as HTMLElement
    expect(player).not.toBeNull()
    // transform/opacity num ancestral prenderia o position:fixed fora da tela (ex.: recarregar no meio da página)
    for (let el = player.parentElement; el && el.tagName !== 'SECTION'; el = el.parentElement) {
      expect(el.style.transform, el.className).toBe('')
      expect(el.style.opacity, el.className).toBe('')
    }
  })

  it('fixa o mini player quando o hero sai pelo topo', () => {
    renderHero()
    expect(closeButton()).not.toBeInTheDocument()
    scrollHero(false)
    expect(closeButton()).toBeInTheDocument()
  })

  it('fixa assim que quase todo o vídeo sumiu por cima, sem esperar sair 100%', () => {
    renderHero()
    // só 10% do vídeo ainda aparece (o resto já passou por baixo do cabeçalho)
    emit({ isIntersecting: true, intersectionRatio: 0.1, boundingClientRect: { top: -150 } as DOMRect })
    expect(closeButton()).toBeInTheDocument()
  })

  it('não fixa enquanto boa parte do vídeo ainda aparece', () => {
    renderHero()
    emit({ isIntersecting: true, intersectionRatio: 0.6, boundingClientRect: { top: -40 } as DOMRect })
    expect(closeButton()).not.toBeInTheDocument()
  })

  it('vídeo de apresentação começa sozinho, sem som, e o toque abre o player do YouTube', async () => {
    renderHero()
    expect(new URL(document.querySelector('iframe')!.src).searchParams.get('mute')).toBe('1')
    await userEvent.click(screen.getByRole('button', { name: 'Assistir vídeo de apresentação' }))
    const player = document.querySelector('iframe')!
    expect(player.src).toMatch(/^https:\/\/www\.youtube\.com\/embed\/7cZmrHpubBA\?/)
    expect(player).toHaveAttribute('title', 'Assistir vídeo de apresentação')
    expect(player).toHaveAttribute('allowfullscreen')
  })

  it('vídeo continua tocando (mesmo iframe) quando vira mini player', async () => {
    renderHero()
    await userEvent.click(screen.getByRole('button', { name: 'Assistir vídeo de apresentação' }))
    const before = document.querySelector('iframe')
    scrollHero(false)
    expect(document.querySelector('iframe')).toBe(before)
  })

  it('fechar o mini player para o vídeo (sem áudio tocando escondido)', async () => {
    renderHero()
    await userEvent.click(screen.getByRole('button', { name: 'Assistir vídeo de apresentação' }))
    scrollHero(false)
    await userEvent.click(closeButton()!)
    expect(document.querySelector('iframe')).toBeNull()
  })

  it('fechar esconde o mini player até o hero reaparecer', async () => {
    renderHero()
    scrollHero(false)
    await userEvent.click(closeButton()!)
    expect(closeButton()).not.toBeInTheDocument()

    scrollHero(false)
    expect(closeButton()).not.toBeInTheDocument()

    scrollHero(true)
    scrollHero(false)
    expect(closeButton()).toBeInTheDocument()
  })

  describe('mini player arrastável', () => {
    const pinAt = () => {
      renderHero()
      scrollHero(false)
      const player = pinnedPlayer()
      placeAt(player, { left: 700, top: 500, width: 262, height: 180 })
      return player
    }

    it('arrastar pela barra leva o mini player para outro lugar', () => {
      const player = pinAt()
      drag(moveHandle(), [750, 510], [650, 410])
      expect(player.style.left).toBe('600px')
      expect(player.style.top).toBe('400px')
    })

    it('não deixa o mini player sair da tela', () => {
      const player = pinAt()
      drag(moveHandle(), [750, 510], [-5000, -5000])
      expect([player.style.left, player.style.top]).toEqual(['8px', '8px'])

      placeAt(player, { left: 8, top: 8, width: 262, height: 180 })
      drag(moveHandle(), [20, 20], [9000, 9000])
      // 1024 - 262 - 8 e 768 - 180 - 8
      expect([player.style.left, player.style.top]).toEqual(['754px', '580px'])
    })

    it('não deixa o mini player cobrir o cabeçalho', () => {
      const header = document.createElement('header')
      header.getBoundingClientRect = () => ({ top: 0, bottom: 72, left: 0, right: 1024, width: 1024, height: 72 }) as DOMRect
      document.body.append(header)
      const player = pinAt()
      drag(moveHandle(), [750, 510], [750, -5000])
      expect(player.style.top).toBe('80px')
      header.remove()
    })

    it('setas do teclado também movem o mini player', async () => {
      const player = pinAt()
      moveHandle().focus()
      await userEvent.keyboard('{ArrowLeft}{ArrowUp}')
      expect([player.style.left, player.style.top]).toEqual(['680px', '480px'])
    })

    it('ao voltar para o hero o vídeo fica no lugar dele, e o mini player lembra onde estava', () => {
      const player = pinAt()
      drag(moveHandle(), [750, 510], [650, 410])

      scrollHero(true)
      expect(player.style.left).toBe('')
      expect(player.style.top).toBe('')

      scrollHero(false)
      expect([player.style.left, player.style.top]).toEqual(['600px', '400px'])
    })

    it('arrastar não recarrega o vídeo (mesmo iframe)', async () => {
      renderHero()
      await userEvent.click(screen.getByRole('button', { name: 'Assistir vídeo de apresentação' }))
      const before = document.querySelector('iframe')
      scrollHero(false)
      placeAt(pinnedPlayer(), { left: 700, top: 500, width: 262, height: 180 })
      drag(moveHandle(), [750, 510], [650, 410])
      expect(document.querySelector('iframe')).toBe(before)
    })
  })
})
