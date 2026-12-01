import { act, render, screen } from '@testing-library/react'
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

  it('tocar no play troca a capa pelo player do Drive', async () => {
    renderHero()
    expect(document.querySelector('iframe')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Assistir vídeo de apresentação' }))
    const player = document.querySelector('iframe')!
    expect(player).toHaveAttribute('src', 'https://drive.google.com/file/d/1AkgInABJNCmP9aCNddh5LdBJFtkDv6KW/preview')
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
})
