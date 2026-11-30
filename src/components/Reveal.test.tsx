import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Reveal } from './Reveal'

// O caso "reduzir movimento" fica em Reveal.reduced.test.tsx: a Motion guarda a preferência
// na primeira leitura, então cada cenário precisa de um arquivo (módulos isolados).
describe('Reveal', () => {
  it('sem preferência, começa invisível para animar a entrada', () => {
    render(<Reveal>conteúdo</Reveal>)
    expect(screen.getByText('conteúdo').style.opacity).toBe('0')
  })
})
