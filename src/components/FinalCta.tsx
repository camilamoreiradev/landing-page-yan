import { useLang } from '../i18n/LangContext'
import { CtaButton } from './CtaButton'
import { Divider } from './Divider'
import styles from './FinalCta.module.css'
import { Reveal } from './Reveal'
import s from './sections.module.css'

export function FinalCta() {
  const { c } = useLang()

  return (
    <section className={`${s.section} ${styles.final}`}>
      <Divider tone="bg" />
      <Reveal className={styles.inner}>
        <h2 className={styles.title}>{c.finalTitle}</h2>
        <p className={styles.sub}>{c.finalSub}</p>
        <div className={styles.ctaWrap}>
          <CtaButton />
        </div>
      </Reveal>
    </section>
  )
}
