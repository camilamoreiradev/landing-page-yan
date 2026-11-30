import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { useTheme } from './useTheme'

function Probe() {
  const { theme, toggleTheme } = useTheme()
  return <button onClick={toggleTheme}>{theme}</button>
}

describe('tema', () => {
  it('começa escuro por padrão', () => {
    render(<Probe />)
    expect(screen.getByRole('button')).toHaveTextContent('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('toggleTheme alterna data-theme e persiste', async () => {
    render(<Probe />)
    await userEvent.click(screen.getByRole('button'))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('pj-theme')).toBe('light')
  })

  it('tema salvo inválido cai para dark', () => {
    localStorage.setItem('pj-theme', 'azul')
    render(<Probe />)
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('localStorage que lança não quebra a página', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    render(<Probe />)
    expect(document.documentElement.dataset.theme).toBe('dark')
    await userEvent.click(screen.getByRole('button'))
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
