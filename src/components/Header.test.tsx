import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { LangProvider } from '../i18n/LangContext'
import { Header } from './Header'

const renderHeader = () =>
  render(
    <LangProvider>
      <Header />
    </LangProvider>,
  )

describe('Header', () => {
  it('marca o idioma escolhido com aria-pressed', async () => {
    renderHeader()
    const pt = screen.getByRole('button', { name: 'PT' })
    const en = screen.getByRole('button', { name: 'EN' })
    expect(pt).toHaveAttribute('aria-pressed', 'true')
    expect(en).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(en)
    expect(en).toHaveAttribute('aria-pressed', 'true')
    expect(pt).toHaveAttribute('aria-pressed', 'false')
  })

  it('botão de tema alterna entre escuro e claro', async () => {
    renderHeader()
    const toggle = screen.getByRole('button', { name: 'Alternar tema claro/escuro' })
    expect(document.documentElement.dataset.theme).toBe('dark')
    await userEvent.click(toggle)
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('aparece sem depender do JavaScript de animação (entrada só por CSS)', () => {
    renderHeader()
    expect(screen.getByRole('banner').style.opacity).toBe('')
  })

  it('rótulo do botão de tema acompanha o idioma', async () => {
    renderHeader()
    await userEvent.click(screen.getByRole('button', { name: 'ES' }))
    expect(screen.getByRole('button', { name: 'Cambiar tema claro/oscuro' })).toBeInTheDocument()
  })
})
