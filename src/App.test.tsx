import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  // LazyMotion está em modo strict: usar `motion.*` em vez de `m.*` faria a página quebrar aqui
  it('renderiza todas as seções na ordem do protótipo', () => {
    render(<App />)
    const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(titles).toEqual(['Conteúdo', 'Perguntas frequentes', 'Avaliações', 'Treine com mais estratégia'])
    expect(screen.getAllByRole('link', { name: /Adquira já/ })).toHaveLength(2)
    expect(screen.getByText('© 2026 Preguiça Jiu-Jitsu')).toBeInTheDocument()
    expect(screen.getAllByRole('img', { name: '5 de 5 estrelas' })).toHaveLength(3)
  })

  it('os dois botões de compra levam ao checkout da Kiwify', () => {
    render(<App />)
    for (const cta of screen.getAllByRole('link', { name: /Adquira já/ })) {
      expect(cta).toHaveAttribute('href', 'https://pay.kiwify.com.br/L6uoBon')
    }
  })

  // Os recursos de animação precisam estar no JS principal; sem eles a resposta fica presa invisível
  it('vídeo de demonstração: tocar no play abre o vídeo do Drive', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Assistir vídeo de demonstração' }))
    expect(screen.getByTitle('Assistir vídeo de demonstração')).toHaveAttribute(
      'src',
      'https://drive.google.com/file/d/1nBRTen6Jjz9tAXBv5G1wYaX5F3GgVfge/preview',
    )
  })

  it('resposta do FAQ termina de abrir', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Por quanto tempo terei acesso?' }))
    const panel = document.getElementById('faq-panel-1')!
    await waitFor(() => expect(panel.style.opacity).toBe('1'), { timeout: 2000 })
  })

  it('trocar o idioma traduz a página inteira', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: /^ES/ }))
    expect(screen.getByRole('heading', { level: 2, name: 'Opiniones' })).toBeInTheDocument()
    expect(screen.getAllByRole('img', { name: '5 de 5 estrellas' })).toHaveLength(3)
    expect(screen.getByRole('heading', { level: 3, name: 'Guardia' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Adquiérelo ya/ })).toHaveLength(2)
    expect(screen.getByText('Todos los derechos reservados.')).toBeInTheDocument()
  })
})
