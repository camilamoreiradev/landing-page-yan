import { domMax, LazyMotion, MotionConfig } from 'motion/react'
import { Content } from './components/Content'
import { Faq } from './components/Faq'
import { FinalCta } from './components/FinalCta'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Reviews } from './components/Reviews'
import { LangProvider } from './i18n/LangContext'

export default function App() {
  return (
    // Recursos de animação (domMax, inclui layoutId) vão junto no JS principal: se viessem num arquivo
    // à parte e ele falhasse, tudo que começa invisível ficaria invisível. strict: só componentes `m`.
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <LangProvider>
          <Header />
          <main>
            <Hero />
            <Content />
            <Faq />
            <Reviews />
            <FinalCta />
          </main>
          <Footer />
        </LangProvider>
      </MotionConfig>
    </LazyMotion>
  )
}
