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

const scrollHero = (visible: boolean) =>
  act(() => {
    heroCallback?.(
      [{ isIntersecting: visible, boundingClientRect: { top: visible ? 0 : -400 } } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    )
  })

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
