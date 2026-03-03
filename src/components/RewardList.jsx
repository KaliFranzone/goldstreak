import { useState } from 'react'
import { Gift } from '@phosphor-icons/react'
import { useLanguage } from '../contexts/LanguageContext'
import { useApp } from '../contexts/AppContext'
import RewardCard from './RewardCard'
import RewardForm from './RewardForm'
import './RewardList.css'

export default function RewardList({ onToast }) {
  const { t } = useLanguage()
  const { rewards, addReward, updateReward, deleteReward, redeemReward, totalPoints, redemptions } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editingReward, setEditingReward] = useState(null)
  const [showHistory, setShowHistory] = useState(false)

  const handleSave = (data) => {
    if (editingReward) {
      updateReward(editingReward.id, data)
    } else {
      addReward(data)
    }
    setShowForm(false)
    setEditingReward(null)
  }

  const handleEdit = (reward) => {
    setEditingReward(reward)
    setShowForm(true)
  }

  const handleDelete = (id) => {
    if (confirm(t('delete') + '?')) {
      deleteReward(id)
    }
  }

  const handleRedeem = (rewardId) => {
    const reward = rewards.find(r => r.id === rewardId)
    if (!reward) return
    if (confirm(t('redeemConfirm', { name: reward.name, cost: reward.cost }))) {
      const success = redeemReward(rewardId)
      if (success) {
        onToast(`${t('redeemed')} ${reward.icon} -${reward.cost} ${t('pts')}`)
      }
    }
  }

  const handleClose = () => {
    setShowForm(false)
    setEditingReward(null)
  }

  const sortedRedemptions = [...redemptions].reverse()

  return (
    <div className="view">
      <div className="rewards-header">
        <h2 className="view-title">{t('rewards')}</h2>
        <button className="btn btn-gold add-btn" onClick={() => setShowForm(true)}>+</button>
      </div>

      {rewards.length === 0 ? (
        <div className="empty-state">
          <Gift size={48} weight="duotone" className="empty-icon-ph" />
          <p>{t('noRewards')}</p>
          <button className="btn btn-gold" onClick={() => setShowForm(true)}>
            {t('noRewardsCta')}
          </button>
        </div>
      ) : (
        <div className="reward-card-list">
          {rewards.map(reward => {
            const canAfford = totalPoints >= reward.cost
            const pointsNeeded = reward.cost - totalPoints
            return (
              <RewardCard
                key={reward.id}
                reward={reward}
                canAfford={canAfford}
                pointsNeeded={pointsNeeded}
                onRedeem={handleRedeem}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            )
          })}
        </div>
      )}

      {redemptions.length > 0 && (
        <div className="history-section">
          <button
            className="history-toggle"
            onClick={() => setShowHistory(!showHistory)}
          >
            {t('history')} ({redemptions.length}) {showHistory ? '▲' : '▼'}
          </button>
          {showHistory && (
            <div className="history-list">
              {sortedRedemptions.map(r => (
                <div key={r.id} className="history-item">
                  <span className="history-icon">{r.rewardIcon || '🎁'}</span>
                  <span className="history-name">{r.rewardName}</span>
                  <span className="history-date">{r.date}</span>
                  <span className="history-points">-{r.pointsSpent} {t('pts')}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showForm && (
        <RewardForm
          reward={editingReward}
          onSave={handleSave}
          onClose={handleClose}
        />
      )}
    </div>
  )
}
