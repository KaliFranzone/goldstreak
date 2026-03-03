import { useState, useMemo } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { useApp } from '../contexts/AppContext'
import { getDaysInMonth, getFirstDayOfWeek } from '../utils/dates'
import './Calendar.css'

const WEEKDAYS_ES = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom']
const WEEKDAYS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function Calendar() {
  const { lang } = useLanguage()
  const { habits, completions } = useApp()

  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())

  const weekdays = lang === 'es' ? WEEKDAYS_ES : WEEKDAYS_EN
  const months = lang === 'es' ? MONTHS_ES : MONTHS_EN

  const activeHabitIds = useMemo(() =>
    habits.filter(h => !h.archived).map(h => h.id),
    [habits]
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
      const total = activeHabitIds.length
      const completed = dayCompletions.length
      const ratio = total > 0 ? completed / total : 0
      data.push({ day: d, dateStr, completed, total, ratio })
    }
    return data
  }, [year, month, daysInMonth, completions, activeHabitIds])

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  return (
    <div className="calendar">
      <div className="calendar-nav">
        <button className="calendar-arrow" onClick={prevMonth}>‹</button>
        <span className="calendar-month">{months[month]} {year}</span>
        <button className="calendar-arrow" onClick={nextMonth}>›</button>
      </div>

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
            className={`calendar-cell ${dateStr === todayStr ? 'today' : ''}`}
          >
            <span className="calendar-day">{day}</span>
            {ratio === 1 && <span className="calendar-dot full" />}
            {ratio > 0 && ratio < 1 && <span className="calendar-dot partial" />}
          </div>
        ))}
      </div>
    </div>
  )
}
