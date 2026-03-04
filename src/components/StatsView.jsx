import { useState } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import Calendar from './Calendar'
import HeatMap from './HeatMap'
import Stats from './Stats'
import './StatsView.css'

export default function StatsView() {
  const { t } = useLanguage()
  const [tab, setTab] = useState('calendar')

  return (
    <div className="view">
      <div className="stats-tabs">
        <button
          className={`stats-tab ${tab === 'calendar' ? 'active' : ''}`}
          onClick={() => setTab('calendar')}
        >
          {t('calendar')}
        </button>
        <button
          className={`stats-tab ${tab === 'heatmap' ? 'active' : ''}`}
          onClick={() => setTab('heatmap')}
        >
          {t('heatMap')}
        </button>
        <button
          className={`stats-tab ${tab === 'stats' ? 'active' : ''}`}
          onClick={() => setTab('stats')}
        >
          {t('stats')}
        </button>
      </div>

      {tab === 'calendar' && <Calendar />}
      {tab === 'heatmap' && <HeatMap />}
      {tab === 'stats' && <Stats />}
    </div>
  )
}
