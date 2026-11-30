import { m } from 'motion/react'
import type { ReactNode } from 'react'
import { Reveal } from './Reveal'
import styles from './SectionTitle.module.css'

/** Título de seção com o traço dourado à esquerda, que se estende ao entrar na tela. */
export function SectionTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <Reveal className={`${styles.wrap} ${className}`}>
      <m.span
        className={styles.bar}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
      />
      <h2 className={styles.title}>{children}</h2>
    </Reveal>
  )
}
