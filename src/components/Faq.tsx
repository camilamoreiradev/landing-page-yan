import { AnimatePresence, m } from 'motion/react'
import { useState } from 'react'
import { useLang } from '../i18n/LangContext'
import { Divider } from './Divider'
import styles from './Faq.module.css'
import { PlusIcon } from './icons'
import { Reveal } from './Reveal'
import s from './sections.module.css'
import { SectionTitle } from './SectionTitle'

export function Faq() {
  const { c } = useLang()
  const [open, setOpen] = useState(0)

  return (
    <section id="faq" className={s.section}>
      <Divider tone="bg" />
      <div className={s.narrow}>
        <SectionTitle>{c.faqTitle}</SectionTitle>
        <div className={styles.list}>
          {c.faqs.map((f, i) => {
            const isOpen = open === i
            const panelId = `faq-panel-${i}`
            const buttonId = `faq-q-${i}`
            return (
              <Reveal key={i} delay={i * 0.08} className={`${styles.item} ${isOpen ? styles.itemOpen : ''}`}>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className={styles.question}
                >
                  {f.q}
                  <span className={styles.icon}>
                    <PlusIcon />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <m.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className={styles.panel}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
                    >
                      <p className={styles.answer}>{f.a}</p>
                    </m.div>
                  )}
                </AnimatePresence>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
