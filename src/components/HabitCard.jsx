import { useState } from 'react'
import { Check, Flame } from '@phosphor-icons/react'
import { useLanguage } from '../contexts/LanguageContext'
import { CATEGORY_MAP } from '../utils/categories'
import './HabitCard.css'

const DIFFICULTY_DOTS = { easy: '•', medium: '••', hard: '•••' }

export default function HabitCard({ habit, isCompleted, streakCount, onToggle }) {
  const { t } = useLanguage()
  const [animating, setAnimating] = useState(false)

  const handleToggle = () => {
    if (!isCompleted) {
      setAnimating(true)
      setTimeout(() => setAnimating(false), 600)
    }
    onToggle(habit.id)
  }

  return (
    <div className={`habit-card card ${isCompleted ? 'completed' : ''} ${animating ? 'shine-border' : ''}`}>
      <div className="habit-card-left">
        <span className="habit-card-icon">{habit.icon}</span>
        <div className="habit-card-info">
          <div className="habit-card-top-row">
            <span className="habit-card-name">{habit.name}</span>
          </div>
          <div className="habit-card-meta">
            <span
              className="habit-card-cat-dot"
              style={{ background: CATEGORY_MAP[habit.category]?.color }}
            />
            <span className="habit-card-diff">{DIFFICULTY_DOTS[habit.difficulty]}</span>
            {streakCount > 0 && (
              <span className={`habit-card-streak ${streakCount >= 7 ? 'shine-border streak-glow' : ''}`}>
                <Flame size={12} weight="fill" /> {streakCount}
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        className={`habit-checkbox ${isCompleted ? 'checked' : ''}`}
        onClick={handleToggle}
        aria-label={isCompleted ? t('completed') : t('confirm')}
      >
        {isCompleted && <Check size={16} weight="bold" className="check-icon" />}
      </button>
    </div>
  )
}
