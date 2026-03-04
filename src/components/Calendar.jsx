import { useState, useMemo } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { useApp } from '../contexts/AppContext'
import { Check, X, NotePencil } from '@phosphor-icons/react'
import { getDaysInMonth, getFirstDayOfWeek } from '../utils/dates'
import './Calendar.css'

const WEEKDAYS_ES = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom']
const WEEKDAYS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function Calendar() {
  const { t, lang } = useLanguage()
  const { habits, completions } = useApp()

  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [selectedDay, setSelectedDay] = useState(null)
  const [filterHabitId, setFilterHabitId] = useState(null)

  const weekdays = lang === 'es' ? WEEKDAYS_ES : WEEKDAYS_EN
  const months = lang === 'es' ? MONTHS_ES : MONTHS_EN

  const activeHabits = useMemo(() =>
    habits.filter(h => !h.archived),
    [habits]
  )

  const activeHabitIds = useMemo(() =>
    activeHabits.map(h => h.id),
    [activeHabits]
  )

  const daysInMonth = getDaysInMonth(year, month)
  const firstDay = getFirstDayOfWeek(year, month)

  const dayData = useMemo(() => {
    const data = []
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      const dayCompletions = completions.filter(c =>
        c.date === dateStr && activeHabitIds.includes(c.habitId)
      )

      let total, completed, ratio
      if (filterHabitId) {
        total = 1
        completed = dayCompletions.some(c => c.habitId === filterHabitId) ? 1 : 0
        ratio = completed
      } else {
        total = activeHabitIds.length
        completed = dayCompletions.length
        ratio = total > 0 ? completed / total : 0
      }

      const points = dayCompletions.reduce((sum, c) => sum + c.points, 0)
      data.push({ day: d, dateStr, completed, total, ratio, points, completions: dayCompletions })
    }
    return data
  }, [year, month, daysInMonth, completions, activeHabitIds, filterHabitId])

  // Monthly summary
  const monthSummary = useMemo(() => {
    const totalCompletions = dayData.reduce((sum, d) => sum + d.completed, 0)
    const totalPoints = dayData.reduce((sum, d) => sum + d.points, 0)
    const daysWithData = dayData.filter(d => d.total > 0)
    const totalPossible = daysWithData.reduce((sum, d) => sum + d.total, 0)
    const rate = totalPossible > 0 ? Math.round((totalCompletions / totalPossible) * 100) : 0
    return { totalCompletions, totalPoints, rate }
  }, [dayData])

  const prevMonth = () => {
    setSelectedDay(null)
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }

  const nextMonth = () => {
    setSelectedDay(null)
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const selectedDayData = selectedDay
    ? dayData.find(d => d.dateStr === selectedDay)
    : null

  // Get habits completed on the selected day
  const selectedDayHabits = useMemo(() => {
    if (!selectedDayData) return []
    const completedIds = new Set(selectedDayData.completions.map(c => c.habitId))
    return activeHabits.map(h => ({
      ...h,
      completed: completedIds.has(h.id),
      points: selectedDayData.completions.find(c => c.habitId === h.id)?.points || 0,
    }))
  }, [selectedDayData, activeHabits])

  return (
    <div className="calendar">
      {/* Habit filter */}
      {activeHabits.length > 1 && (
        <div className="cal-filter-bar">
          <button
            className={`cal-filter-chip ${filterHabitId === null ? 'active' : ''}`}
            onClick={() => setFilterHabitId(null)}
          >
            {t('allHabits')}
          </button>
          {activeHabits.map(h => (
            <button
              key={h.id}
              className={`cal-filter-chip ${filterHabitId === h.id ? 'active' : ''}`}
              onClick={() => setFilterHabitId(filterHabitId === h.id ? null : h.id)}
            >
              {h.icon} {h.name}
            </button>
          ))}
        </div>
      )}

      {/* Month navigation */}
      <div className="calendar-nav">
        <button className="calendar-arrow" onClick={prevMonth}>&#8249;</button>
        <span className="calendar-month">{months[month]} {year}</span>
        <button className="calendar-arrow" onClick={nextMonth}>&#8250;</button>
      </div>

      {/* Day grid */}
      <div className="calendar-grid">
        {weekdays.map(d => (
          <div key={d} className="calendar-weekday">{d}</div>
        ))}

        {Array.from({ length: firstDay }, (_, i) => (
          <div key={`empty-${i}`} className="calendar-cell empty" />
        ))}

        {dayData.map(({ day, dateStr, ratio }) => (
          <div
            key={day}
            className={`calendar-cell ${dateStr === todayStr ? 'today' : ''} ${dateStr === selectedDay ? 'selected' : ''} ${ratio === 1 ? 'cell-full' : ratio > 0 ? 'cell-partial' : ''}`}
            onClick={() => setSelectedDay(selectedDay === dateStr ? null : dateStr)}
          >
            <span className="calendar-day">{day}</span>
            {ratio === 1 && <span className="calendar-dot full" />}
            {ratio > 0 && ratio < 1 && <span className="calendar-dot partial" />}
          </div>
        ))}
      </div>

      {/* Monthly summary */}
      <div className="cal-summary">
        <div className="cal-summary-item">
          <span className="cal-summary-val">{monthSummary.totalCompletions}</span>
          <span className="cal-summary-label">{t('totalCompletions')}</span>
        </div>
        <div className="cal-summary-item">
          <span className="cal-summary-val">{monthSummary.rate}%</span>
          <span className="cal-summary-label">{t('completionRate')}</span>
        </div>
        <div className="cal-summary-item">
          <span className="cal-summary-val">{monthSummary.totalPoints}</span>
          <span className="cal-summary-label">{t('pts')}</span>
        </div>
      </div>

      {/* Day detail panel */}
      {selectedDayData && (
        <div className="cal-detail card">
          <div className="cal-detail-header">
            <span className="cal-detail-date">
              {new Date(selectedDay + 'T00:00:00').toLocaleDateString(
                lang === 'es' ? 'es-AR' : 'en-US',
                { weekday: 'short', day: 'numeric', month: 'short' }
              )}
            </span>
            <span className="cal-detail-pts">
              {selectedDayData.points} {t('pts')}
            </span>
          </div>
          <div className="cal-detail-habits">
            {selectedDayHabits.map(h => (
              <div key={h.id} className={`cal-detail-habit ${h.completed ? 'done' : 'missed'}`}>
                <span className="cal-detail-icon">{h.icon}</span>
                <span className="cal-detail-name">{h.name}</span>
                {h.completed
                  ? <Check size={14} weight="bold" className="cal-detail-check" />
                  : <X size={14} weight="bold" className="cal-detail-miss" />
                }
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
