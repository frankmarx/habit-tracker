// Streak lengths worth a bigger celebration, and how to say them.

const MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365]
const UNITS = { daily: 'day', weekly: 'week', monthly: 'month' }

export const isMilestone = (streak) => MILESTONES.includes(streak) || (streak > 365 && streak % 100 === 0)

export const streakLabel = (streak, cycle) => `${streak} ${UNITS[cycle]}${streak === 1 ? '' : 's'}`
