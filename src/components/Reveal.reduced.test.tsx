import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Reveal } from './Reveal'

describe('Reveal com "reduzir movimento"', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      (query: string): MediaQueryList =>
        ({
          matches: query.includes('prefers-reduced-motion'),
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList,
    )
  })

  it('o conteúdo já aparece visível, sem esperar animação', () => {
    render(<Reveal>conteúdo</Reveal>)
    expect(screen.getByText('conteúdo').style.opacity).toBe('')
  })
})
