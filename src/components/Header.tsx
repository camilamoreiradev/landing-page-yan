import { AnimatePresence, m } from 'motion/react'
import { HTML_LANG, LANG_NAMES, LANGS } from '../i18n/copy'
import { useLang } from '../i18n/LangContext'
import { useTheme } from '../theme/useTheme'
import styles from './Header.module.css'
import { LogoMark, MoonIcon, SunIcon } from './icons'

export function Header() {
  const { lang, setLang, c } = useLang()
  const { theme, toggleTheme } = useTheme()

  return (
    <header className={styles.header}>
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
                  // Nome completo para leitor de tela, pronunciado na própria língua (lang)
                  aria-label={`${l.toUpperCase()} (${LANG_NAMES[l]})`}
                  lang={HTML_LANG[l]}
                  aria-pressed={active}
                  onClick={() => setLang(l)}
                  className={`${styles.lang} ${active ? styles.langActive : ''}`}
                >
                  {active && (
                    <m.span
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

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? c.themeToLight : c.themeToDark}
            className={styles.theme}
          >
            <AnimatePresence mode="wait" initial={false}>
              <m.span
                key={theme}
                className={styles.themeIcon}
                initial={{ rotate: -90, scale: 0.6, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 90, scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              </m.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
    </header>
  )
}
