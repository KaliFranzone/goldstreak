import { useMemo } from 'react'
import { Flame, Trophy, ChartBar } from '@phosphor-icons/react'
import { useLanguage } from '../contexts/LanguageContext'
import { useApp } from '../contexts/AppContext'
import { getStreak, getBestStreak } from '../utils/streaks'
import { getToday, getWeekStart } from '../utils/dates'
import './Stats.css'

export default function Stats() {
  const { t } = useLanguage()
  const { habits, completions } = useApp()

  const activeHabits = habits.filter(h => !h.archived)
  const today = getToday()
  const weekStart = getWeekStart(today)
  const monthStart = today.slice(0, 7)

  const stats = useMemo(() => {
    // Best current streak
    let bestCurrent = { count: 0, habit: null }
    let bestEver = { count: 0, habit: null }
    for (const h of activeHabits) {
      const current = getStreak(h.id, completions, today)
      const best = getBestStreak(h.id, completions)
      if (current > bestCurrent.count) bestCurrent = { count: current, habit: h }
      if (best > bestEver.count) bestEver = { count: best, habit: h }
    }

    // Points this week
    const pointsWeek = completions
      .filter(c => c.date >= weekStart)
      .reduce((sum, c) => sum + c.points, 0)

    // Points this month
    const pointsMonth = completions
      .filter(c => c.date.startsWith(monthStart))
      .reduce((sum, c) => sum + c.points, 0)

    // Top habits by consistency (% of days completed since creation)
    const topHabits = activeHabits
      .map(h => {
        const totalCompletions = completions.filter(c => c.habitId === h.id).length
        const daysSinceCreation = Math.max(1, Math.floor(
          (new Date(today + 'T00:00:00') - new Date(h.createdAt + 'T00:00:00')) / 86400000
        ) + 1)
        const rate = Math.min(100, Math.round((totalCompletions / daysSinceCreation) * 100))
        return { habit: h, totalCompletions, rate }
      })
      .sort((a, b) => b.rate - a.rate)
      .slice(0, 3)

    // Completion rate this month
    const daysInMonth = new Date(
      Number(monthStart.slice(0, 4)),
      Number(monthStart.slice(5, 7)),
      0
    ).getDate()
    const todayDay = Number(today.slice(8, 10))
    const possibleCompletions = activeHabits.length * todayDay
    const actualCompletions = completions
      .filter(c => c.date.startsWith(monthStart) && activeHabits.some(h => h.id === c.habitId))
      .length
    const completionRate = possibleCompletions > 0
      ? Math.round((actualCompletions / possibleCompletions) * 100)
      : 0

    return { bestCurrent, bestEver, pointsWeek, pointsMonth, topHabits, completionRate }
  }, [activeHabits, completions, today, weekStart, monthStart])

  if (activeHabits.length === 0) {
    return (
      <div className="empty-state">
        <ChartBar size={48} weight="duotone" className="empty-icon-ph" />
        <p>{t('noHabits')}</p>
      </div>
    )
  }

  return (
    <div className="stats">
      <div className="stat-card card">
        <div className="stat-header">{t('currentStreak')}</div>
        <div className="stat-value">
          {stats.bestCurrent.count > 0 ? (
            <>
              <span className="stat-number"><Flame size={22} weight="fill" className="stat-icon-flame" /> {stats.bestCurrent.count}</span>
              <span className="stat-detail">
                {t('days')} — {stats.bestCurrent.habit?.icon} {stats.bestCurrent.habit?.name}
              </span>
            </>
          ) : (
            <span className="stat-muted">—</span>
          )}
        </div>
      </div>

      <div className="stat-card card">
        <div className="stat-header">{t('bestStreak')}</div>
        <div className="stat-value">
          {stats.bestEver.count > 0 ? (
            <>
              <span className="stat-number"><Trophy size={22} weight="fill" className="stat-icon-trophy" /> {stats.bestEver.count}</span>
              <span className="stat-detail">
                {t('days')} — {stats.bestEver.habit?.icon} {stats.bestEver.habit?.name}
              </span>
            </>
          ) : (
            <span className="stat-muted">—</span>
          )}
        </div>
      </div>

      <div className="stat-row">
        <div className="stat-card card">
          <div className="stat-header">{t('pointsThisWeek')}</div>
          <div className="stat-number gold">{stats.pointsWeek}</div>
        </div>
        <div className="stat-card card">
          <div className="stat-header">{t('pointsThisMonth')}</div>
          <div className="stat-number gold">{stats.pointsMonth}</div>
        </div>
      </div>

      <div className="stat-card card">
        <div className="stat-header">{t('completionRate')}</div>
        <div className="stat-bar-container">
          <div className="stat-bar" style={{ width: `${stats.completionRate}%` }} />
        </div>
        <div className="stat-number gold">{stats.completionRate}%</div>
      </div>

      {stats.topHabits.length > 0 && (
        <div className="stat-card card">
          <div className="stat-header">{t('topHabits')}</div>
          <div className="top-habits">
            {stats.topHabits.map(({ habit, rate }) => (
              <div key={habit.id} className="top-habit-row">
                <span className="top-habit-name">{habit.icon} {habit.name}</span>
                <div className="top-habit-bar-container">
                  <div className="top-habit-bar" style={{ width: `${rate}%` }} />
                </div>
                <span className="top-habit-rate">{rate}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
