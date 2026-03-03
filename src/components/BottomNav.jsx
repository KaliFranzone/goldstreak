import { House, ListChecks, ChartBar, Gift, GearSix } from '@phosphor-icons/react'
import { useLanguage } from '../contexts/LanguageContext'
import './BottomNav.css'

const TABS = [
  { id: 'home', Icon: House, labelKey: 'home' },
  { id: 'habits', Icon: ListChecks, labelKey: 'habits' },
  { id: 'stats', Icon: ChartBar, labelKey: 'stats' },
  { id: 'rewards', Icon: Gift, labelKey: 'rewards' },
  { id: 'settings', Icon: GearSix, labelKey: 'settings' },
]

export default function BottomNav({ activeTab, onTabChange }) {
  const { t } = useLanguage()

  return (
    <nav className="bottom-nav">
      {TABS.map(tab => (
        <button
          key={tab.id}
          className={`bottom-nav-tab ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onTabChange(tab.id)}
        >
          <tab.Icon
            size={22}
            weight={activeTab === tab.id ? 'fill' : 'regular'}
            className="bottom-nav-icon"
          />
          <span className="bottom-nav-label">{t(tab.labelKey)}</span>
        </button>
      ))}
    </nav>
  )
}
