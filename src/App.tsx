import { MotionConfig } from 'motion/react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { LangProvider } from './i18n/LangContext'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LangProvider>
        <Header />
        <main>
          <Hero />
        </main>
      </LangProvider>
    </MotionConfig>
  )
}
