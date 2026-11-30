import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { LangProvider, useLang } from './LangContext'

function Probe() {
  const { c, setLang } = useLang()
  return (
    <div>
      <p>{c.tagline}</p>
      <button onClick={() => setLang('pt')}>PT</button>
      <button onClick={() => setLang('en')}>EN</button>
      <button onClick={() => setLang('es')}>ES</button>
    </div>
  )
}

const renderProbe = () =>
  render(
    <LangProvider>
      <Probe />
    </LangProvider>,
  )

describe('idioma', () => {
  it('começa em português', () => {
    renderProbe()
    expect(screen.getByText('Pense menos, aprenda mais.')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('pt-BR')
  })

  it('troca para EN mostra tagline em inglês', async () => {
    renderProbe()
    await userEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(screen.getByText('Think less, learn more.')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
    expect(localStorage.getItem('pj-lang')).toBe('en')
  })

  it('restaura o idioma salvo', () => {
    localStorage.setItem('pj-lang', 'es')
    renderProbe()
    expect(screen.getByText('Piensa menos, aprende más.')).toBeInTheDocument()
  })

  it('idioma salvo inválido cai para pt', () => {
    localStorage.setItem('pj-lang', 'fr')
    renderProbe()
    expect(screen.getByText('Pense menos, aprenda mais.')).toBeInTheDocument()
  })
})
