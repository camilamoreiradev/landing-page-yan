import { useLang } from '../i18n/LangContext'
import styles from './Footer.module.css'

export function Footer() {
  const { c } = useLang()
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span>© 2026 Preguiça Jiu-Jitsu</span>
        <span>{c.footer}</span>
      </div>
    </footer>
  )
}
