import { describe, expect, it, vi } from 'vitest'
import html from '../../index.html?raw'

// O script inline do <head> aplica o tema salvo antes do primeiro desenho (sem piscar do escuro para o claro).
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1]

const runInitScript = () => {
  document.documentElement.dataset.theme = 'dark'
  new Function(script!)()
}

describe('script de tema no <head>', () => {
  it('existe no index.html', () => {
    expect(script).toBeTruthy()
  })

  it('aplica o tema claro salvo antes do React carregar', () => {
    localStorage.setItem('pj-theme', 'light')
    runInitScript()
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('ignora valor salvo inválido', () => {
    localStorage.setItem('pj-theme', 'azul')
    runInitScript()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('não quebra se o armazenamento estiver bloqueado', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    expect(runInitScript).not.toThrow()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
