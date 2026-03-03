const BASE_POINTS = {
  easy: 10,
  medium: 25,
  hard: 50,
}

const STREAK_BONUSES = [
  { minDays: 30, bonus: 20 },
  { minDays: 14, bonus: 10 },
  { minDays: 7, bonus: 5 },
  { minDays: 3, bonus: 2 },
]

export function calculatePoints(difficulty, streakDay) {
  const base = BASE_POINTS[difficulty] || 10
  let bonus = 0

  for (const { minDays, bonus: b } of STREAK_BONUSES) {
    if (streakDay >= minDays) {
      bonus = b
      break
    }
  }

  return { base, bonus, total: base + bonus }
}

export function getTotalPoints(completions, redemptions) {
  const earned = completions.reduce((sum, c) => sum + c.points, 0)
  const spent = redemptions.reduce((sum, r) => sum + r.pointsSpent, 0)
  return earned - spent
}
