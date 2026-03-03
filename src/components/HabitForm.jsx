import { useState, useEffect } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import './HabitForm.css'

const CATEGORIES = [
  { id: 'fitness', icon: '💪', labelKey: 'catFitness' },
  { id: 'health', icon: '❤️', labelKey: 'catHealth' },
  { id: 'study', icon: '📚', labelKey: 'catStudy' },
  { id: 'work', icon: '💼', labelKey: 'catWork' },
  { id: 'lifestyle', icon: '🌟', labelKey: 'catLifestyle' },
  { id: 'mindfulness', icon: '🧘', labelKey: 'catMindfulness' },
  { id: 'custom', icon: '➕', labelKey: 'catCustom' },
]

const DIFFICULTIES = [
  { id: 'easy', pts: 10, labelKey: 'easy' },
  { id: 'medium', pts: 25, labelKey: 'medium' },
  { id: 'hard', pts: 50, labelKey: 'hard' },
]

const SUGGESTED_EMOJIS = {
  fitness: ['🏃', '🏋️', '🚴', '🏊', '⚽', '🧗'],
  health: ['💊', '🥗', '💧', '😴', '🍎', '🧃'],
  study: ['📖', '💻', '✍️', '🧠', '📝', '🎓'],
  work: ['📊', '📧', '🤝', '💡', '📅', '✅'],
  lifestyle: ['🧹', '🌱', '📸', '🎨', '🎵', '👨‍🍳'],
  mindfulness: ['🧘', '🙏', '📓', '🌅', '🫁', '☕'],
  custom: ['⭐', '🎯', '🔥', '💎', '🚀', '🌈'],
}

export default function HabitForm({ habit, onSave, onClose }) {
  const { t } = useLanguage()
  const isEdit = !!habit

  const [name, setName] = useState(habit?.name || '')
  const [category, setCategory] = useState(habit?.category || 'fitness')
  const [difficulty, setDifficulty] = useState(habit?.difficulty || 'medium')
  const [icon, setIcon] = useState(habit?.icon || '🏃')

  useEffect(() => {
    if (!isEdit) {
      setIcon(SUGGESTED_EMOJIS[category]?.[0] || '⭐')
    }
  }, [category, isEdit])

  const isValid = name.trim().length >= 2

  const handleSave = () => {
    if (!isValid) return
    onSave({ name: name.trim(), category, difficulty, icon })
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        <div className="modal-handle" />

        <h2 className="form-title">{isEdit ? t('editHabit') : t('newHabit')}</h2>

        <div className="form-group">
          <label className="form-label">{t('habitName')}</label>
          <input
            className="input"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder={t('habitNamePlaceholder')}
          />
        </div>

        <div className="form-group">
          <label className="form-label">{t('category')}</label>
          <div className="category-chips">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                className={`category-chip ${category === cat.id ? 'active' : ''}`}
                onClick={() => setCategory(cat.id)}
                title={t(cat.labelKey)}
              >
                <span>{cat.icon}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">{t('difficulty')}</label>
          <div className="difficulty-buttons">
            {DIFFICULTIES.map(diff => (
              <button
                key={diff.id}
                className={`difficulty-btn ${difficulty === diff.id ? 'active' : ''}`}
                onClick={() => setDifficulty(diff.id)}
              >
                <span className="difficulty-label">{t(diff.labelKey)}</span>
                <span className="difficulty-pts">{diff.pts} {t('pts')}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">{t('emoji')}</label>
          <div className="emoji-picker">
            {(SUGGESTED_EMOJIS[category] || SUGGESTED_EMOJIS.custom).map(em => (
              <button
                key={em}
                className={`emoji-btn ${icon === em ? 'active' : ''}`}
                onClick={() => setIcon(em)}
              >
                {em}
              </button>
            ))}
          </div>
          <input
            className="input emoji-input"
            type="text"
            value={icon}
            onChange={e => setIcon(e.target.value)}
            placeholder={t('emojiPlaceholder')}
            maxLength={4}
          />
        </div>

        <div className="form-actions">
          <button className="btn btn-ghost" onClick={onClose}>
            {t('cancel')}
          </button>
          <button
            className={`btn btn-gold ${isValid ? 'shine-border' : ''}`}
            onClick={handleSave}
            disabled={!isValid}
          >
            {t('save')}
          </button>
        </div>
      </div>
    </div>
  )
}

export { CATEGORIES }
