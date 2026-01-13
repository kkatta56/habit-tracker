import { useState, useEffect } from 'react'
import './App.css'
import CalendarHeatmap from './components/CalendarHeatmap'
import ProgressChart from './components/ProgressChart'

function App() {
  // State for storing habits - starts empty, loads from localStorage
  const [habits, setHabits] = useState([])
  const [newHabitName, setNewHabitName] = useState('')
  // State for filtering visualizations by habit
  const [selectedHabitId, setSelectedHabitId] = useState(null)

  // Load habits from localStorage when app starts
  useEffect(() => {
    const saved = localStorage.getItem('habits')
    if (saved) {
      setHabits(JSON.parse(saved))
    }
  }, [])

  // Save habits to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits))
  }, [habits])

  // Add a new habit
  const addHabit = (e) => {
    e.preventDefault()
    if (!newHabitName.trim()) return

    const newHabit = {
      id: Date.now(),
      name: newHabitName.trim(),
      completedDates: [], // Array of dates when habit was completed
      createdAt: new Date().toISOString(),
    }

    setHabits([...habits, newHabit])
    setNewHabitName('')
  }

  // Toggle habit completion for today
  const toggleHabit = (habitId) => {
    const today = new Date().toISOString().split('T')[0]

    setHabits(habits.map(habit => {
      if (habit.id !== habitId) return habit

      const alreadyCompleted = habit.completedDates.includes(today)
      return {
        ...habit,
        completedDates: alreadyCompleted
          ? habit.completedDates.filter(date => date !== today)
          : [...habit.completedDates, today]
      }
    }))
  }

  // Delete a habit
  const deleteHabit = (habitId) => {
    if (window.confirm('Are you sure you want to delete this habit?')) {
      setHabits(habits.filter(habit => habit.id !== habitId))
      // Clear selection if deleted habit was selected
      if (selectedHabitId === habitId) {
        setSelectedHabitId(null)
      }
    }
  }

  // Check if habit is completed today
  const isCompletedToday = (habit) => {
    const today = new Date().toISOString().split('T')[0]
    return habit.completedDates.includes(today)
  }

  // Calculate current streak for a habit
  const getStreak = (habit) => {
    const sortedDates = [...habit.completedDates].sort().reverse()
    if (sortedDates.length === 0) return 0

    let streak = 0
    let currentDate = new Date()

    // Check if completed today, if not start from yesterday
    const today = currentDate.toISOString().split('T')[0]
    if (!sortedDates.includes(today)) {
      currentDate.setDate(currentDate.getDate() - 1)
    }

    while (true) {
      const dateStr = currentDate.toISOString().split('T')[0]
      if (sortedDates.includes(dateStr)) {
        streak++
        currentDate.setDate(currentDate.getDate() - 1)
      } else {
        break
      }
    }

    return streak
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Habit Tracker</h1>
        <p>Build better habits, one day at a time</p>
      </header>

      <main className="main">
        {/* Add new habit form */}
        <form onSubmit={addHabit} className="add-habit-form">
          <input
            type="text"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="Enter a new habit..."
            className="habit-input"
          />
          <button type="submit" className="add-btn">Add Habit</button>
        </form>

        {/* Habits list */}
        <div className="habits-list">
          {habits.length === 0 ? (
            <div className="empty-state">
              <p>No habits yet. Add your first habit above!</p>
            </div>
          ) : (
            habits.map(habit => (
              <div key={habit.id} className={`habit-card ${isCompletedToday(habit) ? 'completed' : ''}`}>
                <div className="habit-info">
                  <h3>{habit.name}</h3>
                  <div className="habit-stats">
                    <span className="streak">
                      {getStreak(habit)} day streak
                    </span>
                    <span className="total">
                      {habit.completedDates.length} total completions
                    </span>
                  </div>
                </div>
                <div className="habit-actions">
                  <button
                    onClick={() => toggleHabit(habit.id)}
                    className={`toggle-btn ${isCompletedToday(habit) ? 'done' : ''}`}
                  >
                    {isCompletedToday(habit) ? 'Done!' : 'Mark Done'}
                  </button>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Visualizations section - only show if there are habits */}
        {habits.length > 0 && (
          <div className="visualizations">
            <div className="viz-header">
              <h2>Progress Visualizations</h2>
              {/* Filter dropdown to view specific habit or all */}
              <select
                value={selectedHabitId || ''}
                onChange={(e) => setSelectedHabitId(e.target.value ? Number(e.target.value) : null)}
                className="habit-filter"
              >
                <option value="">All Habits</option>
                {habits.map(habit => (
                  <option key={habit.id} value={habit.id}>
                    {habit.name}
                  </option>
                ))}
              </select>
            </div>

            <CalendarHeatmap habits={habits} selectedHabitId={selectedHabitId} />
            <ProgressChart habits={habits} selectedHabitId={selectedHabitId} />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
