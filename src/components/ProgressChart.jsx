import { useMemo } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'
import { format, subDays, eachDayOfInterval, startOfWeek, endOfWeek, eachWeekOfInterval, subWeeks } from 'date-fns'
import './ProgressChart.css'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

function ProgressChart({ habits, selectedHabitId }) {
  // Generate daily completion data for the last 30 days
  const dailyData = useMemo(() => {
    const today = new Date()
    const startDate = subDays(today, 29)
    const days = eachDayOfInterval({ start: startDate, end: today })

    const labels = days.map(day => format(day, 'MMM d'))
    const data = days.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd')
      let count = 0

      habits.forEach(habit => {
        if (selectedHabitId && habit.id !== selectedHabitId) return
        if (habit.completedDates.includes(dateStr)) {
          count++
        }
      })

      return count
    })

    return { labels, data }
  }, [habits, selectedHabitId])

  // Generate weekly completion data for the last 12 weeks
  const weeklyData = useMemo(() => {
    const today = new Date()
    const startDate = startOfWeek(subWeeks(today, 11))
    const weeks = eachWeekOfInterval({ start: startDate, end: today })

    const labels = weeks.map(week => {
      const weekEnd = endOfWeek(week)
      return format(week, 'MMM d')
    })

    const data = weeks.map(weekStart => {
      const weekEnd = endOfWeek(weekStart)
      const daysInWeek = eachDayOfInterval({ start: weekStart, end: weekEnd })
      let count = 0

      daysInWeek.forEach(day => {
        const dateStr = format(day, 'yyyy-MM-dd')
        habits.forEach(habit => {
          if (selectedHabitId && habit.id !== selectedHabitId) return
          if (habit.completedDates.includes(dateStr)) {
            count++
          }
        })
      })

      return count
    })

    return { labels, data }
  }, [habits, selectedHabitId])

  const lineChartData = {
    labels: dailyData.labels,
    datasets: [
      {
        label: 'Daily Completions',
        data: dailyData.data,
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.3,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  }

  const barChartData = {
    labels: weeklyData.labels,
    datasets: [
      {
        label: 'Weekly Completions',
        data: weeklyData.data,
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
        borderColor: '#667eea',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  }

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          maxRotation: 45,
          minRotation: 45,
        },
      },
    },
  }

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  }

  return (
    <div className="progress-charts">
      <div className="chart-container">
        <h3>Daily Progress (Last 30 Days)</h3>
        <div className="chart-wrapper">
          <Line data={lineChartData} options={lineOptions} />
        </div>
      </div>

      <div className="chart-container">
        <h3>Weekly Progress (Last 12 Weeks)</h3>
        <div className="chart-wrapper">
          <Bar data={barChartData} options={barOptions} />
        </div>
      </div>
    </div>
  )
}

export default ProgressChart
