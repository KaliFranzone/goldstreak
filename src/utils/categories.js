import { Barbell, Heart, BookOpen, Briefcase, Sparkle, Flower, PlusCircle } from '@phosphor-icons/react'

export const CATEGORIES = [
  { id: 'fitness',     emoji: '💪', labelKey: 'catFitness',     color: '#FF6B35', Icon: Barbell },
  { id: 'health',      emoji: '❤️', labelKey: 'catHealth',      color: '#E53935', Icon: Heart },
  { id: 'study',       emoji: '📚', labelKey: 'catStudy',       color: '#5C6BC0', Icon: BookOpen },
  { id: 'work',        emoji: '💼', labelKey: 'catWork',        color: '#26A69A', Icon: Briefcase },
  { id: 'lifestyle',   emoji: '🌟', labelKey: 'catLifestyle',   color: '#AB47BC', Icon: Sparkle },
  { id: 'mindfulness', emoji: '🧘', labelKey: 'catMindfulness', color: '#66BB6A', Icon: Flower },
  { id: 'custom',      emoji: '➕', labelKey: 'catCustom',      color: '#78909C', Icon: PlusCircle },
]

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]))
