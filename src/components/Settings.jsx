import { useRef } from 'react'
import { DownloadSimple, UploadSimple, Trash, Moon, Sun, CircleHalf } from '@phosphor-icons/react'
import { useLanguage } from '../contexts/LanguageContext'
import { useTheme } from '../contexts/ThemeContext'
import { useApp } from '../contexts/AppContext'
import './Settings.css'

export default function Settings({ onToast }) {
  const { t, lang, setLang } = useLanguage()
  const { theme, setTheme } = useTheme()
  const { exportData, importData, clearAllData } = useApp()
  const fileRef = useRef()

  const handleExport = () => {
    const json = exportData()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `goldstreak-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    onToast(t('dataExported'))
  }

  const handleImport = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const success = importData(ev.target.result)
      onToast(success ? t('dataImported') : t('importError'))
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleClear = () => {
    if (confirm(t('deleteAllConfirm'))) {
      if (confirm(t('deleteAllConfirm2'))) {
        clearAllData()
        onToast(t('deleteAll'))
      }
    }
  }

  return (
    <div className="view">
      <h2 className="view-title">{t('settings')}</h2>

      <div className="settings-list">
        <div className="setting-item card">
          <span className="setting-label">{t('theme')}</span>
          <div className="lang-toggle">
            <button
              className={`lang-btn ${theme === 'dark' ? 'active' : ''}`}
              onClick={() => setTheme('dark')}
              title={t('themeDark')}
            >
              <Moon size={16} weight="bold" />
            </button>
            <button
              className={`lang-btn ${theme === 'light' ? 'active' : ''}`}
              onClick={() => setTheme('light')}
              title={t('themeLight')}
            >
              <Sun size={16} weight="bold" />
            </button>
            <button
              className={`lang-btn ${theme === 'auto' ? 'active' : ''}`}
              onClick={() => setTheme('auto')}
              title={t('themeAuto')}
            >
              <CircleHalf size={16} weight="bold" />
            </button>
          </div>
        </div>

        <div className="setting-item card">
          <span className="setting-label">{t('language')}</span>
          <div className="lang-toggle">
            <button
              className={`lang-btn ${lang === 'es' ? 'active' : ''}`}
              onClick={() => setLang('es')}
            >
              ES
            </button>
            <button
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
              onClick={() => setLang('en')}
            >
              EN
            </button>
          </div>
        </div>

        <div className="setting-item card">
          <span className="setting-label">{t('exportData')}</span>
          <button className="btn btn-ghost btn-sm-setting" onClick={handleExport}>
            <DownloadSimple size={16} weight="bold" /> {t('exportData')}
          </button>
        </div>

        <div className="setting-item card">
          <span className="setting-label">{t('importData')}</span>
          <button className="btn btn-ghost btn-sm-setting" onClick={() => fileRef.current?.click()}>
            <UploadSimple size={16} weight="bold" /> {t('importData')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            style={{ display: 'none' }}
          />
        </div>

        <div className="setting-item card">
          <span className="setting-label">{t('deleteAll')}</span>
          <button className="btn btn-danger btn-sm-setting" onClick={handleClear}>
            <Trash size={16} weight="bold" /> {t('deleteAll')}
          </button>
        </div>
      </div>
    </div>
  )
}
