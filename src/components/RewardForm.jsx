import { useState } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import './RewardForm.css'

const SUGGESTED_EMOJIS = ['🎬', '🍕', '🎮', '🛒', '☕', '🎵', '📱', '🍫', '🛌', '✈️', '🎁', '🏖️']

export default function RewardForm({ reward, onSave, onClose }) {
  const { t } = useLanguage()
  const isEdit = !!reward

  const [name, setName] = useState(reward?.name || '')
  const [description, setDescription] = useState(reward?.description || '')
  const [cost, setCost] = useState(reward?.cost || '')
  const [icon, setIcon] = useState(reward?.icon || '🎬')

  const isValid = name.trim().length >= 2 && Number(cost) > 0

  const handleSave = () => {
    if (!isValid) return
    onSave({ name: name.trim(), description: description.trim(), cost: Number(cost), icon })
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        <div className="modal-handle" />

        <h2 className="form-title">{isEdit ? t('editReward') : t('newReward')}</h2>

        <div className="form-group">
          <label className="form-label">{t('rewardName')}</label>
          <input
            className="input"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder={t('rewardNamePlaceholder')}
            autoFocus
          />
        </div>

        <div className="form-group">
          <label className="form-label">{t('description')}</label>
          <input
            className="input"
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder={t('descriptionPlaceholder')}
          />
        </div>

        <div className="form-group">
          <label className="form-label">{t('cost')} ({t('pts')})</label>
          <input
            className="input cost-input"
            type="number"
            min="1"
            value={cost}
            onChange={e => setCost(e.target.value)}
            placeholder="100"
          />
        </div>

        <div className="form-group">
          <label className="form-label">{t('emoji')}</label>
          <div className="emoji-picker">
            {SUGGESTED_EMOJIS.map(em => (
              <button
                key={em}
                className={`emoji-btn ${icon === em ? 'active' : ''}`}
                onClick={() => setIcon(em)}
              >
                {em}
              </button>
            ))}
          </div>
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
