import { m } from 'motion/react'
import { useLang } from '../i18n/LangContext'
import { Divider } from './Divider'
import { StarIcon, UserIcon } from './icons'
import { Reveal } from './Reveal'
import styles from './Reviews.module.css'
import s from './sections.module.css'
import { SectionTitle } from './SectionTitle'

const STARS = [0, 1, 2, 3, 4]

export function Reviews() {
  const { c } = useLang()

  return (
    <section id="avaliacoes" className={`${s.section} ${s.alt}`}>
      <Divider tone="bg2" />
      <div className={s.container}>
        <SectionTitle>{c.reviewsTitle}</SectionTitle>
        <div className={styles.grid}>
          {c.reviews.map((text, i) => (
            // O Reveal anima a entrada; o figure interno cuida do hover (transform próprio)
            <Reveal key={i} delay={i * 0.1} className={styles.cell}>
              <figure className={styles.card}>
                <div className={styles.stars} role="img" aria-label={c.ratingLabel}>
                  {STARS.map((n) => (
                    <m.span
                      key={n}
                      className={styles.star}
                      initial={{ scale: 0, rotate: -30 }}
                      whileInView={{ scale: 1, rotate: 0 }}
                      viewport={{ once: true }}
                      transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.35 + i * 0.1 + n * 0.06 }}
                    >
                      <StarIcon />
                    </m.span>
                  ))}
                </div>
                <blockquote className={styles.quote}>“{text}”</blockquote>
                <figcaption className={styles.author}>
                  <span className={styles.avatar}>
                    <UserIcon />
                  </span>
                  <span className={styles.name}>[{c.studentName}]</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
