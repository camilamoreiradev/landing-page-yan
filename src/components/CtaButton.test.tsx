import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LangProvider } from '../i18n/LangContext'
import { CtaButton } from './CtaButton'

const renderCta = (href: string) =>
  render(
    <LangProvider>
      <CtaButton href={href} />
    </LangProvider>,
  )

describe('CtaButton', () => {
  it('com link https, aponta para o checkout', () => {
    renderCta('https://pay.kiwify.com.br/abc123')
    expect(screen.getByRole('link', { name: /Adquira já/ })).toHaveAttribute('href', 'https://pay.kiwify.com.br/abc123')
  })

  // sem href, nem Ctrl+clique / clique do meio / "abrir em nova aba" leva a uma página 404
  it('com o marcador, não tem href e fica marcado como indisponível', () => {
    renderCta('[LINK DO CHECKOUT KIWIFY]')
    const cta = screen.getByRole('link', { name: /Adquira já/ })
    expect(cta).not.toHaveAttribute('href')
    expect(cta).toHaveAttribute('aria-disabled', 'true')
  })

  it('link sem https (relativo) também é tratado como não configurado', () => {
    renderCta('pay.kiwify.com.br/abc123')
    expect(screen.getByRole('link', { name: /Adquira já/ })).not.toHaveAttribute('href')
  })
})
