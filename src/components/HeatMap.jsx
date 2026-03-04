import { useMemo, useState } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { useApp } from '../contexts/AppContext'
import './HeatMap.css'

const MONTHS_SHORT_ES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const MONTHS_SHORT_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function HeatMap() {
  const { t, lang } = useLanguage()
  const { habits, completions } = useApp()
  const [tooltip, setTooltip] = useState(null)

  const monthsShort = lang === 'es' ? MONTHS_SHORT_ES : MONTHS_SHORT_EN

  const activeHabitIds = useMemo(() =>
    habits.filter(h => !h.archived).map(h => h.id),
    [habits]
  )

  // Build 365-day grid data
  const { weeks, monthLabels } = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Build completion map for fast lookups
    const compMap = {}
    completions.forEach(c => {
      if (!activeHabitIds.includes(c.habitId)) return
      if (!compMap[c.date]) compMap[c.date] = { count: 0, points: 0 }
      compMap[c.date].count++
      compMap[c.date].points += c.points
    })

    const totalHabits = activeHabitIds.length
    const days = []

    // Go back 364 days (52 weeks * 7 = 364 + today = 365)
    for (let i = 364; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().slice(0, 10)
      const data = compMap[dateStr] || { count: 0, points: 0 }
      const ratio = totalHabits > 0 ? data.count / totalHabits : 0

      let level = 0
      if (ratio > 0 && ratio <= 0.25) level = 1
      else if (ratio > 0.25 && ratio <= 0.5) level = 2
      else if (ratio > 0.5 && ratio <= 0.75) level = 3
      else if (ratio > 0.75) level = 4

      days.push({
        dateStr,
        dayOfWeek: d.getDay() === 0 ? 6 : d.getDay() - 1, // Mon=0
        count: data.count,
        total: totalHabits,
        points: data.points,
        level,
        month: d.getMonth(),
        date: d.getDate(),
      })
    }

    // Group into weeks (columns)
    const wks = []
    let currentWeek = []
    // Pad first week with empty cells if needed
    const firstDow = days[0].dayOfWeek
    for (let i = 0; i < firstDow; i++) {
      currentWeek.push(null)
    }

    days.forEach(day => {
      currentWeek.push(day)
      if (currentWeek.length === 7) {
        wks.push(currentWeek)
        currentWeek = []
      }
    })
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null)
      wks.push(currentWeek)
    }

    // Build month labels with their column positions
    const labels = []
    let lastMonth = -1
    wks.forEach((week, colIdx) => {
      const firstDayInWeek = week.find(d => d !== null)
      if (firstDayInWeek && firstDayInWeek.month !== lastMonth) {
        // Only add label if it's the start of a month (day 1-7)
        if (firstDayInWeek.date <= 7) {
          labels.push({ month: firstDayInWeek.month, col: colIdx })
        }
        lastMonth = firstDayInWeek.month
      }
    })

    return { weeks: wks, monthLabels: labels }
  }, [completions, activeHabitIds])

  const handleCellClick = (day) => {
    if (!day) return
    setTooltip(tooltip?.dateStr === day.dateStr ? null : day)
  }

  return (
    <div className="heatmap">
      <h3 className="heatmap-title">{t('heatMap')}</h3>

      <div className="heatmap-scroll">
        {/* Month labels */}
        <div className="heatmap-months" style={{ gridTemplateColumns: `repeat(${weeks.length}, 1fr)` }}>
          {monthLabels.map(({ month, col }) => (
            <span
              key={`${month}-${col}`}
              className="heatmap-month-label"
              style={{ gridColumn: col + 1 }}
            >
              {monthsShort[month]}
            </span>
          ))}
        </div>

        {/* Heat grid */}
        <div className="heatmap-grid" style={{ gridTemplateColumns: `repeat(${weeks.length}, 1fr)` }}>
          {weeks.map((week, colIdx) =>
            week.map((day, rowIdx) => (
              <div
                key={`${colIdx}-${rowIdx}`}
                className={`heatmap-cell ${day ? `level-${day.level}` : 'empty'}`}
                style={{ gridColumn: colIdx + 1, gridRow: rowIdx + 1 }}
                onClick={() => handleCellClick(day)}
              />
            ))
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="heatmap-legend">
        <span className="heatmap-legend-label">{t('lessActive')}</span>
        <div className="heatmap-cell level-0" />
        <div className="heatmap-cell level-1" />
        <div className="heatmap-cell level-2" />
        <div className="heatmap-cell level-3" />
        <div className="heatmap-cell level-4" />
        <span className="heatmap-legend-label">{t('moreActive')}</span>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div className="heatmap-tooltip card">
          <span className="heatmap-tooltip-date">
            {new Date(tooltip.dateStr + 'T00:00:00').toLocaleDateString(
              lang === 'es' ? 'es-AR' : 'en-US',
              { day: 'numeric', month: 'short', year: 'numeric' }
            )}
          </span>
          <span className="heatmap-tooltip-data">
            {t('habitsCompleted', { n: tooltip.count, total: tooltip.total })}
            {tooltip.points > 0 && ` — ${tooltip.points} ${t('pts')}`}
          </span>
        </div>
      )}
    </div>
  )
}
