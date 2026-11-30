import { LazyMotion, MotionConfig } from 'motion/react'
import { Content } from './components/Content'
import { Faq } from './components/Faq'
import { FinalCta } from './components/FinalCta'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Reviews } from './components/Reviews'
import { LangProvider } from './i18n/LangContext'

// Os recursos de animação (domMax, inclui layoutId) chegam num arquivo à parte, depois do primeiro desenho
const loadFeatures = () => import('./motionFeatures').then((mod) => mod.default)

export default function App() {
  return (
    // strict: só componentes `m` são aceitos, garantindo que o carregamento parcial funcione
    <LazyMotion features={loadFeatures} strict>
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
