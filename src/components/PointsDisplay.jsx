import { Star } from '@phosphor-icons/react'
import { useApp } from '../contexts/AppContext'
import { useLanguage } from '../contexts/LanguageContext'
import './PointsDisplay.css'

export default function PointsDisplay() {
  const { totalPoints } = useApp()
  const { t } = useLanguage()

  return (
    <div className="points-display shine-border">
      <Star size={18} weight="fill" className="points-icon" />
      <span className="points-value">{totalPoints.toLocaleString()}</span>
      <span className="points-label">{t('pts')}</span>
    </div>
  )
}
