import { useState, useCallback } from 'react'
import { Target, Trophy } from '@phosphor-icons/react'
import { useLanguage } from './contexts/LanguageContext'
import { useApp } from './contexts/AppContext'
import BottomNav from './components/BottomNav'
import PointsDisplay from './components/PointsDisplay'
import HabitCard from './components/HabitCard'
import HabitList from './components/HabitList'
import HabitForm from './components/HabitForm'
import RewardList from './components/RewardList'
import StatsView from './components/StatsView'
import Settings from './components/Settings'
import Toast from './components/Toast'
import { formatDateLong, getToday } from './utils/dates'
import './App.css'

function HomeView({ onToast }) {
  const { t, lang } = useLanguage()
  const { habits, toggleCompletion, isCompletedToday, getHabitStreak, addHabit } = useApp()
  const [showForm, setShowForm] = useState(false)

  const activeHabits = habits.filter(h => !h.archived)
  const uncompleted = activeHabits.filter(h => !isCompletedToday(h.id))
  const completed = activeHabits.filter(h => isCompletedToday(h.id))
  const sorted = [...uncompleted, ...completed]

  const allDone = activeHabits.length > 0 && uncompleted.length === 0

  const handleToggle = useCallback((habitId) => {
    const result = toggleCompletion(habitId)
    if (result) {
      const bonus = result.streakDay >= 3 ? ` 🔥` : ''
      onToast(`+${result.points} ${t('pts')}${bonus}`)
    }
  }, [toggleCompletion, onToast, t])

  const handleAddHabit = (data) => {
    addHabit(data)
    setShowForm(false)
  }

  return (
    <div className="view">
      <p className="today-date">{formatDateLong(getToday(), lang)}</p>

      {activeHabits.length === 0 ? (
        <div className="empty-state">
          <Target size={48} weight="duotone" className="empty-icon-ph" />
          <p>{t('noHabits')}</p>
          <button className="btn btn-gold" onClick={() => setShowForm(true)}>
            {t('noHabitsCta')}
          </button>
        </div>
      ) : (
        <>
          {allDone && (
            <div className="all-done-banner shine-border">
              <Trophy size={20} weight="fill" /> {t('completedAll')}
            </div>
          )}
          <div className="habit-card-list">
            {sorted.map(habit => (
              <HabitCard
                key={habit.id}
                habit={habit}
                isCompleted={isCompletedToday(habit.id)}
                streakCount={getHabitStreak(habit.id)}
                onToggle={handleToggle}
              />
            ))}
          </div>
        </>
      )}

      {showForm && (
        <HabitForm onSave={handleAddHabit} onClose={() => setShowForm(false)} />
      )}
    </div>
  )
}

function RewardsView({ onToast }) {
  return <RewardList onToast={onToast} />
}

function SettingsView({ onToast }) {
  return <Settings onToast={onToast} />
}

export default function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [toast, setToast] = useState(null)

  const showToast = useCallback((msg) => {
    setToast(null)
    setTimeout(() => setToast(msg), 10)
  }, [])

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">
          <img src="/icons/favicon.png" alt="" className="app-logo" />
          GoldStreak
        </h1>
        <PointsDisplay />
      </header>

      <main className="app-content">
        {activeTab === 'home' && <HomeView onToast={showToast} />}
        {activeTab === 'habits' && <HabitList />}
        {activeTab === 'stats' && <StatsView />}
        {activeTab === 'rewards' && <RewardsView onToast={showToast} />}
        {activeTab === 'settings' && <SettingsView onToast={showToast} />}
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  )
}
