import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

const EASE = [0.2, 0.7, 0.2, 1] as const

type Tag = 'div' | 'article' | 'figure' | 'li' | 'p' | 'h1'

interface RevealProps {
  as?: Tag
  delay?: number
  className?: string
  children: ReactNode
}

/**
 * Surge de baixo para cima quando entra na tela (equivalente às classes .fu/.rv do protótipo).
 * Com "reduzir movimento" ligado, o conteúdo aparece direto, sem animação.
 */
export function Reveal({ as = 'div', delay = 0, className, children }: RevealProps) {
  const reduce = useReducedMotion()

  if (reduce) {
    const Plain = as
    return <Plain className={className}>{children}</Plain>
  }

  const Animated = motion[as]
  return (
    <Animated
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </Animated>
  )
}
