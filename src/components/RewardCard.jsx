import { Gift, Lock, PencilSimple, Trash } from '@phosphor-icons/react'
import { useLanguage } from '../contexts/LanguageContext'
import './RewardCard.css'

export default function RewardCard({ reward, canAfford, pointsNeeded, onRedeem, onEdit, onDelete }) {
  const { t } = useLanguage()

  return (
    <div className="reward-card card">
      <div className="reward-card-left">
        <span className="reward-card-icon">{reward.icon}</span>
        <div className="reward-card-info">
          <span className="reward-card-name">{reward.name}</span>
          {reward.description && (
            <span className="reward-card-desc">{reward.description}</span>
          )}
        </div>
      </div>

      <div className="reward-card-right">
        {canAfford ? (
          <button className="btn btn-gold btn-sm shine-border" onClick={() => onRedeem(reward.id)}>
            <Gift size={14} weight="fill" /> {reward.cost} {t('pts')}
          </button>
        ) : (
          <div className="reward-locked">
            <Lock size={14} weight="bold" />
            <span className="reward-locked-text">
              {t('needMore', { n: pointsNeeded })}
            </span>
          </div>
        )}

        <div className="reward-card-actions">
          <button className="action-icon-btn" onClick={() => onEdit(reward)}>
            <PencilSimple size={14} weight="bold" />
          </button>
          <button className="action-icon-btn" onClick={() => onDelete(reward.id)}>
            <Trash size={14} weight="bold" />
          </button>
        </div>
      </div>
    </div>
  )
}
