import { addDays, getToday } from './dates'

export function getStreak(habitId, completions, today) {
  today = today || getToday()
  let count = 0
  let date = today

  while (true) {
    const found = completions.some(
      c => c.habitId === habitId && c.date === date
    )
    if (!found) break
    count++
    date = addDays(date, -1)
  }

  return count
}

export function getBestStreak(habitId, completions) {
  const dates = completions
    .filter(c => c.habitId === habitId)
    .map(c => c.date)
    .sort()

  if (dates.length === 0) return 0

  let best = 1
  let current = 1

  for (let i = 1; i < dates.length; i++) {
    if (addDays(dates[i - 1], 1) === dates[i]) {
      current++
      if (current > best) best = current
    } else {
      current = 1
    }
  }

  return best
}
