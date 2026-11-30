import { AnimatePresence, motion } from 'motion/react'
import { LANGS } from '../i18n/copy'
import { useLang } from '../i18n/LangContext'
import { useTheme } from '../theme/useTheme'
import styles from './Header.module.css'
import { LogoMark, MoonIcon, SunIcon } from './icons'

const EASE = [0.2, 0.7, 0.2, 1] as const

export function Header() {
  const { lang, setLang, c } = useLang()
  const { theme, toggleTheme } = useTheme()

  return (
    <motion.header
      className={styles.header}
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <div className={styles.inner}>
        <a href="#topo" className={styles.brand}>
          <span className={styles.mark}>
            <LogoMark />
          </span>
          <span className={styles.name}>
            Preguiça
            <br />
            Jiu-Jitsu
          </span>
        </a>

        <div className={styles.controls}>
          <div role="group" aria-label={c.langLabel} className={styles.langs}>
            {LANGS.map((l) => {
              const active = l === lang
              return (
                <button
                  key={l}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLang(l)}
                  className={`${styles.lang} ${active ? styles.langActive : ''}`}
                >
                  {active && (
                    <motion.span
                      layoutId="lang-pill"
                      className={styles.pill}
                      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                    />
                  )}
                  <span className={styles.langLabel}>{l.toUpperCase()}</span>
                </button>
              )
            })}
          </div>

          <button type="button" onClick={toggleTheme} aria-label={c.themeLabel} className={styles.theme}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                className={styles.themeIcon}
                initial={{ rotate: -90, scale: 0.6, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 90, scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
    </motion.header>
  )
}
