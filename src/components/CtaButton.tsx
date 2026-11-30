import { CHECKOUT_URL } from '../config'
import { useLang } from '../i18n/LangContext'
import styles from './CtaButton.module.css'
import { ArrowIcon } from './icons'

interface CtaButtonProps {
  className?: string
  /** Link do checkout; por padrão vem de src/config.ts */
  href?: string
}

export function CtaButton({ className = '', href = CHECKOUT_URL }: CtaButtonProps) {
  const { c } = useLang()
  // Só um link https completo é tratado como configurado. Sem href, nem "abrir em nova aba" leva a um 404.
  const ready = /^https:\/\//.test(href)

  return (
    <a
      href={ready ? href : undefined}
      role="link"
      aria-disabled={ready ? undefined : true}
      tabIndex={0}
      className={`${styles.cta} ${className}`}
    >
      {c.cta}
      <span className={styles.arrow}>
        <ArrowIcon />
      </span>
    </a>
  )
}
