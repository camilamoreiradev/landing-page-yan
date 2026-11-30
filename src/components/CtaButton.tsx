import type { MouseEvent } from 'react'
import { CHECKOUT_URL } from '../config'
import { useLang } from '../i18n/LangContext'
import styles from './CtaButton.module.css'
import { ArrowIcon } from './icons'

const isPlaceholder = CHECKOUT_URL.startsWith('[')

// Enquanto o link real não for configurado, o clique não leva para uma página quebrada.
const blockPlaceholder = (e: MouseEvent) => {
  if (isPlaceholder) e.preventDefault()
}

export function CtaButton({ className = '' }: { className?: string }) {
  const { c } = useLang()
  return (
    <a href={CHECKOUT_URL} onClick={blockPlaceholder} className={`${styles.cta} ${className}`}>
      {c.cta}
      <span className={styles.arrow}>
        <ArrowIcon />
      </span>
    </a>
  )
}
