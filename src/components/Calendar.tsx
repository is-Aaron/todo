import { useState, useMemo, memo, useCallback } from 'react'
import { Todo } from '../types'
import { getDateString, getDaysInMonth, getFirstDayOfMonth, WEEKDAYS, MONTHS } from '../utils'

interface CalendarProps {
  todos: Todo[]
  selectedDate: string | null
  onSelectDate: (date: string | null) => void
}

const Calendar = memo(function Calendar({ todos, selectedDate, onSelectDate }: CalendarProps) {
  const today = new Date()
  const [currentYear, setCurrentYear] = useState(today.getFullYear())
  const [currentMonth, setCurrentMonth] = useState(today.getMonth())

  // 统计每天的创建和完成数量
  const dateStats = useMemo(() => {
    const stats: Record<string, { created: number; completed: number }> = {}
    
    todos.forEach(todo => {
      // 创建日期
      const createdDate = getDateString(todo.createdAt)
      if (!stats[createdDate]) {
        stats[createdDate] = { created: 0, completed: 0 }
      }
      stats[createdDate].created++
      
      // 完成日期
      if (todo.completedAt) {
        const completedDate = getDateString(todo.completedAt)
        if (!stats[completedDate]) {
          stats[completedDate] = { created: 0, completed: 0 }
        }
        stats[completedDate].completed++
      }
    })
    
    return stats
  }, [todos])

  // 生成日历格子
  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonth)
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth)
    const days: (number | null)[] = []
    
    // 填充月初空白
    for (let i = 0; i < firstDay; i++) {
      days.push(null)
    }
    
    // 填充日期
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day)
    }
    
    return days
  }, [currentYear, currentMonth])

  // 导航到上一个月
  const prevMonth = useCallback(() => {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear(currentYear - 1)
    } else {
      setCurrentMonth(currentMonth - 1)
    }
  }, [currentMonth, currentYear])

  // 导航到下一个月
  const nextMonth = useCallback(() => {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear(currentYear + 1)
    } else {
      setCurrentMonth(currentMonth + 1)
    }
  }, [currentMonth, currentYear])

  // 回到今天
  const goToToday = useCallback(() => {
    setCurrentYear(today.getFullYear())
    setCurrentMonth(today.getMonth())
  }, [today])

  // 检查是否是今天
  const isToday = (day: number): boolean => {
    return (
      day === today.getDate() &&
      currentMonth === today.getMonth() &&
      currentYear === today.getFullYear()
    )
  }

  // 获取日期的统计信息
  const getStats = (day: number) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return dateStats[dateStr] || { created: 0, completed: 0 }
  }

  // 点击日期
  const handleDayClick = (day: number) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    if (selectedDate === dateStr) {
      onSelectDate(null) // 取消选择
    } else {
      onSelectDate(dateStr)
    }
  }

  // 格式化选中日期显示
  const formatSelectedDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    const weekday = WEEKDAYS[date.getDay()]
    return `${month}月${day}日 周${weekday}`
  }

  return (
    <div className="calendar">
      {/* 日历头部 */}
      <div className="calendar-header">
        <button className="nav-btn" onClick={prevMonth}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        
        <div className="calendar-title">
          <span className="year-month">{currentYear}年 {MONTHS[currentMonth]}</span>
          <button className="today-btn" onClick={goToToday}>今天</button>
        </div>
        
        <button className="nav-btn" onClick={nextMonth}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* 星期标题 */}
      <div className="calendar-weekdays">
        {WEEKDAYS.map(day => (
          <div key={day} className="weekday">{day}</div>
        ))}
      </div>

      {/* 日期格子 */}
      <div className="calendar-grid">
        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="calendar-day empty" />
          }
          
          const stats = getStats(day)
          const hasActivity = stats.created > 0 || stats.completed > 0
          const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const isSelected = selectedDate === dateStr
          
          return (
            <button
              key={day}
              className={`calendar-day ${isToday(day) ? 'today' : ''} ${isSelected ? 'selected' : ''} ${hasActivity ? 'has-activity' : ''}`}
              onClick={() => handleDayClick(day)}
            >
              <span className="day-number">{day}</span>
              {hasActivity && (
                <div className="day-dots">
                  {stats.created > 0 && <span className="dot created" title={`${stats.created} 个创建`} />}
                  {stats.completed > 0 && <span className="dot completed" title={`${stats.completed} 个完成`} />}
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* 图例 */}
      <div className="calendar-legend">
        <div className="legend-item">
          <span className="legend-dot created" />
          <span>创建</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot completed" />
          <span>完成</span>
        </div>
      </div>

      {/* 选中日期信息 */}
      {selectedDate && (
        <div className="selected-date-info">
          <div className="selected-date-header">
            <span className="selected-date-text">{formatSelectedDate(selectedDate)}</span>
            <button className="clear-selection" onClick={() => onSelectDate(null)}>
              清除筛选
            </button>
          </div>
          <div className="selected-date-stats">
            <span className="stat-item">
              <span className="stat-label">创建</span>
              <span className="stat-value created">{dateStats[selectedDate]?.created || 0}</span>
            </span>
            <span className="stat-item">
              <span className="stat-label">完成</span>
              <span className="stat-value completed">{dateStats[selectedDate]?.completed || 0}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  )
})

export default Calendar

