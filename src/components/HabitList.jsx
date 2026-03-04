import { useState } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { useApp } from '../contexts/AppContext'
import { ClipboardText, DotsThree, CaretUp, CaretDown } from '@phosphor-icons/react'
import HabitForm from './HabitForm'
import { CATEGORIES } from '../utils/categories'
import './HabitList.css'

const DIFFICULTY_DOTS = { easy: '•', medium: '••', hard: '•••' }

export default function HabitList() {
  const { t } = useLanguage()
  const { habits, addHabit, updateHabit, deleteHabit, archiveHabit } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editingHabit, setEditingHabit] = useState(null)
  const [menuOpen, setMenuOpen] = useState(null)
  const [showArchived, setShowArchived] = useState(false)

  const activeHabits = habits.filter(h => !h.archived)
  const archivedHabits = habits.filter(h => h.archived)

  const grouped = CATEGORIES
    .map(cat => ({
      ...cat,
      habits: activeHabits.filter(h => h.category === cat.id),
    }))
    .filter(g => g.habits.length > 0)

  const handleSave = (data) => {
    if (editingHabit) {
      updateHabit(editingHabit.id, data)
    } else {
      addHabit(data)
    }
    setShowForm(false)
    setEditingHabit(null)
  }

  const handleEdit = (habit) => {
    setEditingHabit(habit)
    setShowForm(true)
    setMenuOpen(null)
  }

  const handleDelete = (id) => {
    if (confirm(t('deleteHabitConfirm'))) {
      deleteHabit(id)
    }
    setMenuOpen(null)
  }

  const handleArchive = (id) => {
    archiveHabit(id)
    setMenuOpen(null)
  }

  const handleClose = () => {
    setShowForm(false)
    setEditingHabit(null)
  }

  return (
    <div className="view">
      <div className="habits-header">
        <h2 className="view-title">{t('myHabits')}</h2>
        <button className="btn btn-gold add-btn" onClick={() => setShowForm(true)}>+</button>
      </div>

      {activeHabits.length === 0 ? (
        <div className="empty-state">
          <ClipboardText size={48} weight="duotone" className="empty-icon-ph" />
          <p>{t('noHabits')}</p>
          <button className="btn btn-gold" onClick={() => setShowForm(true)}>
            {t('noHabitsCta')}
          </button>
        </div>
      ) : (
        <div className="habit-groups">
          {grouped.map(group => (
            <div key={group.id} className="habit-group">
              <div className="group-header">
                <span>{group.emoji}</span>
                <span>{t(group.labelKey)}</span>
              </div>
              {group.habits.map(habit => (
                <div key={habit.id} className="habit-manage-card card">
                  <div className="habit-manage-info">
                    <span className="habit-manage-icon">{habit.icon}</span>
                    <div>
                      <span className="habit-manage-name">{habit.name}</span>
                      <span className="habit-manage-diff">{DIFFICULTY_DOTS[habit.difficulty]}</span>
                    </div>
                  </div>
                  <div className="habit-manage-actions">
                    <button
                      className="menu-btn"
                      onClick={() => setMenuOpen(menuOpen === habit.id ? null : habit.id)}
                    >
                      <DotsThree size={24} weight="bold" />
                    </button>
                    {menuOpen === habit.id && (
                      <div className="action-menu">
                        <button onClick={() => handleEdit(habit)}>{t('edit')}</button>
                        <button onClick={() => handleArchive(habit.id)}>{t('archive')}</button>
                        <button className="danger" onClick={() => handleDelete(habit.id)}>{t('delete')}</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {archivedHabits.length > 0 && (
        <div className="archived-section">
          <button
            className="archived-toggle"
            onClick={() => setShowArchived(!showArchived)}
          >
            {t('archived')} ({archivedHabits.length}) {showArchived ? <CaretUp size={16} weight="bold" /> : <CaretDown size={16} weight="bold" />}
          </button>
          {showArchived && (
            <div className="archived-list">
              {archivedHabits.map(habit => (
                <div key={habit.id} className="habit-manage-card card archived">
                  <div className="habit-manage-info">
                    <span className="habit-manage-icon">{habit.icon}</span>
                    <span className="habit-manage-name">{habit.name}</span>
                  </div>
                  <div className="habit-manage-actions">
                    <button
                      className="menu-btn"
                      onClick={() => setMenuOpen(menuOpen === habit.id ? null : habit.id)}
                    >
                      <DotsThree size={24} weight="bold" />
                    </button>
                    {menuOpen === habit.id && (
                      <div className="action-menu">
                        <button onClick={() => handleArchive(habit.id)}>{t('unarchive')}</button>
                        <button className="danger" onClick={() => handleDelete(habit.id)}>{t('delete')}</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showForm && (
        <HabitForm
          habit={editingHabit}
          onSave={handleSave}
          onClose={handleClose}
        />
      )}
    </div>
  )
}
