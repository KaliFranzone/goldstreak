import { createContext, useContext, useState, useCallback } from 'react'
import es from '../i18n/es'
import en from '../i18n/en'

const translations = { es, en }

const LanguageContext = createContext()

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('goldstreak_language') || 'es'
    } catch {
      return 'es'
    }
  })

  const changeLang = useCallback((newLang) => {
    setLang(newLang)
    try {
      localStorage.setItem('goldstreak_language', newLang)
    } catch { /* ignore */ }
  }, [])

  const t = useCallback((key, params) => {
    let str = translations[lang]?.[key] || translations.es[key] || key
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        str = str.replace(`{${k}}`, v)
      })
    }
    return str
  }, [lang])

  return (
    <LanguageContext.Provider value={{ lang, setLang: changeLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
