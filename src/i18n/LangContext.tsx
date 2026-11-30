import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { readStored, writeStored } from '../lib/storage'
import { COPY, HTML_LANG, LANGS, type Copy, type Lang } from './copy'

const STORAGE_KEY = 'pj-lang'

interface LangValue {
  lang: Lang
  setLang: (lang: Lang) => void
  c: Copy
}

const LangContext = createContext<LangValue | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => readStored(STORAGE_KEY, LANGS, 'pt'))

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang]
    writeStored(STORAGE_KEY, lang)
  }, [lang])

  const value = useMemo(() => ({ lang, setLang, c: COPY[lang] }), [lang])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useLang(): LangValue {
  const value = useContext(LangContext)
  if (!value) throw new Error('useLang precisa estar dentro de <LangProvider>')
  return value
}
