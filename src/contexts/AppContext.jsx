import { createContext, useContext, useCallback, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { getStreak } from '../utils/streaks'
import { calculatePoints, getTotalPoints } from '../utils/points'
import { getToday } from '../utils/dates'

const AppContext = createContext()

export function AppProvider({ children }) {
  const [habits, setHabits] = useLocalStorage('goldstreak_habits', [])
  const [completions, setCompletions] = useLocalStorage('goldstreak_completions', [])
  const [rewards, setRewards] = useLocalStorage('goldstreak_rewards', [])
  const [redemptions, setRedemptions] = useLocalStorage('goldstreak_redemptions', [])

  // --- Habits ---
  const addHabit = useCallback((habit) => {
    setHabits(prev => [...prev, {
      ...habit,
      id: crypto.randomUUID(),
      createdAt: getToday(),
      archived: false,
    }])
  }, [setHabits])

  const updateHabit = useCallback((id, updates) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h))
  }, [setHabits])

  const deleteHabit = useCallback((id) => {
    setHabits(prev => prev.filter(h => h.id !== id))
  }, [setHabits])

  const archiveHabit = useCallback((id) => {
    setHabits(prev => prev.map(h =>
      h.id === id ? { ...h, archived: !h.archived } : h
    ))
  }, [setHabits])

  // --- Completions ---
  const isCompletedToday = useCallback((habitId) => {
    const today = getToday()
    return completions.some(c => c.habitId === habitId && c.date === today)
  }, [completions])

  const toggleCompletion = useCallback((habitId) => {
    const today = getToday()
    const existing = completions.find(c => c.habitId === habitId && c.date === today)

    if (existing) {
      setCompletions(prev => prev.filter(c => !(c.habitId === habitId && c.date === today)))
      return null
    }

    const habit = habits.find(h => h.id === habitId)
    if (!habit) return null

    const streakDay = getStreak(habitId, completions, today) + 1
    const { total } = calculatePoints(habit.difficulty, streakDay)

    const completion = {
      habitId,
      date: today,
      points: total,
      streakDay,
    }

    setCompletions(prev => [...prev, completion])
    return { points: total, streakDay }
  }, [completions, habits, setCompletions])

  // --- Rewards ---
  const addReward = useCallback((reward) => {
    setRewards(prev => [...prev, {
      ...reward,
      id: crypto.randomUUID(),
      createdAt: getToday(),
    }])
  }, [setRewards])

  const updateReward = useCallback((id, updates) => {
    setRewards(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r))
  }, [setRewards])

  const deleteReward = useCallback((id) => {
    setRewards(prev => prev.filter(r => r.id !== id))
  }, [setRewards])

  // --- Redemptions ---
  const redeemReward = useCallback((rewardId) => {
    const reward = rewards.find(r => r.id === rewardId)
    if (!reward) return false

    const total = getTotalPoints(completions, redemptions)
    if (total < reward.cost) return false

    setRedemptions(prev => [...prev, {
      id: crypto.randomUUID(),
      rewardId,
      rewardName: reward.name,
      rewardIcon: reward.icon,
      date: getToday(),
      pointsSpent: reward.cost,
    }])

    return true
  }, [rewards, completions, redemptions, setRedemptions])

  // --- Computed ---
  const totalPoints = useMemo(
    () => getTotalPoints(completions, redemptions),
    [completions, redemptions]
  )

  const getHabitStreak = useCallback((habitId) => {
    return getStreak(habitId, completions)
  }, [completions])

  // --- Data management ---
  const exportData = useCallback(() => {
    return JSON.stringify({
      habits, completions, rewards, redemptions,
      exportedAt: new Date().toISOString(),
    }, null, 2)
  }, [habits, completions, rewards, redemptions])

  const importData = useCallback((jsonStr) => {
    try {
      const data = JSON.parse(jsonStr)
      if (!data.habits || !data.completions || !data.rewards || !data.redemptions) {
        return false
      }
      setHabits(data.habits)
      setCompletions(data.completions)
      setRewards(data.rewards)
      setRedemptions(data.redemptions)
      return true
    } catch {
      return false
    }
  }, [setHabits, setCompletions, setRewards, setRedemptions])

  const clearAllData = useCallback(() => {
    setHabits([])
    setCompletions([])
    setRewards([])
    setRedemptions([])
  }, [setHabits, setCompletions, setRewards, setRedemptions])

  const value = {
    habits, addHabit, updateHabit, deleteHabit, archiveHabit,
    completions, toggleCompletion, isCompletedToday,
    rewards, addReward, updateReward, deleteReward,
    redemptions, redeemReward,
    totalPoints, getHabitStreak,
    exportData, importData, clearAllData,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
