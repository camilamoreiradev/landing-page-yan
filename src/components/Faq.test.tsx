import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { LangProvider } from '../i18n/LangContext'
import { Faq } from './Faq'

const renderFaq = () =>
  render(
    <LangProvider>
      <Faq />
    </LangProvider>,
  )

const question = (name: string) => screen.getByRole('button', { name })

const Q1 = 'Preciso ser faixa-preta para fazer o curso?'
const Q2 = 'Por quanto tempo terei acesso?'
const A1 = /Não. O curso é indicado para todas as graduações/
const A2 = /Você terá acesso vitalício ao curso/

describe('Faq', () => {
  it('primeira pergunta começa aberta', () => {
    renderFaq()
    expect(question(Q1)).toHaveAttribute('aria-expanded', 'true')
    expect(question(Q2)).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText(A1)).toBeInTheDocument()
  })

  it('abrir outra pergunta fecha a anterior', async () => {
    renderFaq()
    await userEvent.click(question(Q2))
    expect(question(Q2)).toHaveAttribute('aria-expanded', 'true')
    expect(question(Q1)).toHaveAttribute('aria-expanded', 'false')
    expect(await screen.findByText(A2)).toBeInTheDocument()
  })

  it('clicar na pergunta aberta fecha todas', async () => {
    renderFaq()
    await userEvent.click(question(Q1))
    expect(question(Q1)).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getAllByRole('button').every((b) => b.getAttribute('aria-expanded') === 'false')).toBe(true)
  })

  it('resposta aberta fica ligada à pergunta por aria-controls', () => {
    renderFaq()
    const id = question(Q1).getAttribute('aria-controls')
    expect(id).toBeTruthy()
    expect(document.getElementById(id!)).toHaveTextContent(A1)
  })
})
