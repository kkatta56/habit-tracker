import { useMemo } from 'react'
import {
  startOfYear,
  endOfYear,
  eachDayOfInterval,
  format,
  getDay,
  startOfWeek,
  subDays,
  isAfter
} from 'date-fns'
import './CalendarHeatmap.css'

// This component shows a GitHub-style calendar heatmap
// It visualizes which days you completed habits
function CalendarHeatmap({ habits, selectedHabitId }) {
  // Get the data to display
  const { weeks, monthLabels } = useMemo(() => {
    const today = new Date()
    // Show last 365 days
    const startDate = subDays(today, 364)
    const endDate = today

    // Get all days in range
    const allDays = eachDayOfInterval({ start: startDate, end: endDate })

    // Count completions per day
    const completionCounts = {}
    habits.forEach(habit => {
      // If a habit is selected, only count that one
      if (selectedHabitId && habit.id !== selectedHabitId) return

      habit.completedDates.forEach(dateStr => {
        if (!completionCounts[dateStr]) {
          completionCounts[dateStr] = 0
        }
        completionCounts[dateStr]++
      })
    })

    // Group days into weeks (columns)
    const weeks = []
    let currentWeek = []

    // Add empty cells for days before first day
    const firstDayOfWeek = getDay(startDate)
    for (let i = 0; i < firstDayOfWeek; i++) {
      currentWeek.push(null)
    }

    allDays.forEach(day => {
      if (isAfter(day, today)) return

      const dateStr = format(day, 'yyyy-MM-dd')
      currentWeek.push({
        date: day,
        dateStr,
        count: completionCounts[dateStr] || 0
      })

      if (currentWeek.length === 7) {
        weeks.push(currentWeek)
        currentWeek = []
      }
    })

    // Push remaining days
    if (currentWeek.length > 0) {
      weeks.push(currentWeek)
    }

    // Generate month labels
    const monthLabels = []
    let lastMonth = -1
    weeks.forEach((week, weekIndex) => {
      const firstDay = week.find(d => d !== null)
      if (firstDay) {
        const month = firstDay.date.getMonth()
        if (month !== lastMonth) {
          monthLabels.push({
            month: format(firstDay.date, 'MMM'),
            weekIndex
          })
          lastMonth = month
        }
      }
    })

    return { weeks, monthLabels }
  }, [habits, selectedHabitId])

  // Determine color intensity based on count
  const getColorClass = (count) => {
    if (count === 0) return 'level-0'
    if (count === 1) return 'level-1'
    if (count === 2) return 'level-2'
    if (count === 3) return 'level-3'
    return 'level-4'
  }

  return (
    <div className="calendar-heatmap">
      <h3>Activity Overview</h3>
      <div className="heatmap-container">
        {/* Month labels */}
        <div className="month-labels">
          {monthLabels.map((label, i) => (
            <span
              key={i}
              className="month-label"
              style={{ gridColumn: label.weekIndex + 1 }}
            >
              {label.month}
            </span>
          ))}
        </div>

        {/* Day labels */}
        <div className="day-labels">
          <span>Mon</span>
          <span>Wed</span>
          <span>Fri</span>
        </div>

        {/* Grid */}
        <div className="heatmap-grid">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="heatmap-week">
              {week.map((day, dayIndex) => (
                <div
                  key={dayIndex}
                  className={`heatmap-day ${day ? getColorClass(day.count) : 'empty'}`}
                  title={day ? `${format(day.date, 'MMM d, yyyy')}: ${day.count} completion${day.count !== 1 ? 's' : ''}` : ''}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="heatmap-legend">
        <span>Less</span>
        <div className="legend-squares">
          <div className="heatmap-day level-0" />
          <div className="heatmap-day level-1" />
          <div className="heatmap-day level-2" />
          <div className="heatmap-day level-3" />
          <div className="heatmap-day level-4" />
        </div>
        <span>More</span>
      </div>
    </div>
  )
}

export default CalendarHeatmap
