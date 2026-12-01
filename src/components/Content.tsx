import { m, type Variants } from 'motion/react'
import { DEMO_VIDEO_URL } from '../config'
import { useLang } from '../i18n/LangContext'
import styles from './Content.module.css'
import { Divider } from './Divider'
import { Reveal } from './Reveal'
import s from './sections.module.css'
import { SectionTitle } from './SectionTitle'
import { VideoPlayer, type Poster } from './VideoPlayer'
import poster1280 from '../assets/demo-poster-1280.jpg'
import poster640 from '../assets/demo-poster-640.jpg'

const DEMO_GRADIENT = 'radial-gradient(110% 90% at 70% 30%, #3d362e 0%, #1c1a17 60%, #0d0c0b 100%)'

// Capa do vídeo de demonstração (a mesma do YouTube)
const DEMO_POSTER: Poster = {
  src: poster1280,
  srcSet: `${poster640} 640w, ${poster1280} 1280w`,
  sizes: '(min-width: 1220px) 1180px, calc(100vw - 40px)',
}

// Itens dos módulos entram um após o outro
const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.25 } } }
const item: Variants = {
  hidden: { opacity: 0, x: -14 },
  show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.2, 0.7, 0.2, 1] } },
}

export function Content() {
  const { c } = useLang()

  return (
    <section id="conteudo" className={`${s.section} ${s.alt}`}>
      <Divider tone="bg2" />
      <div className={s.container}>
        <SectionTitle className={styles.title}>{c.contentTitle}</SectionTitle>

        <div className={styles.modules}>
          {c.modules.map((mod, mi) => (
            <Reveal as="article" key={mod.title} delay={mi * 0.12} className={styles.module}>
              <div className={styles.moduleHead}>
                <span className={styles.dot} />
                <h3 className={styles.moduleTitle}>{mod.title}</h3>
              </div>
              <m.ol className={styles.steps} variants={list} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
                {mod.items.map((label, i) => (
                  <m.li key={label} variants={item} className={styles.step}>
                    <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                    {label}
                  </m.li>
                ))}
              </m.ol>
            </Reveal>
          ))}
        </div>

        <Reveal className={styles.demo}>
          <VideoPlayer label={c.demoVideo} ariaLabel={c.playDemo} size="md" gradient={DEMO_GRADIENT} videoUrl={DEMO_VIDEO_URL} poster={DEMO_POSTER} />
        </Reveal>
      </div>
    </section>
  )
}
