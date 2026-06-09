import { useMemo, memo, useState, useCallback } from 'react'
import { Todo, PRIORITY_CONFIG, Priority } from '../types'
import { getDateString, getTodayString } from '../utils'

interface StatsProps {
  todos: Todo[]
  onClose: () => void
}

// 预设时间范围
type RangePreset = 'week' | 'month' | 'quarter' | 'year' | 'custom'

const RANGE_PRESETS = [
  { key: 'week' as RangePreset, label: '近7天' },
  { key: 'month' as RangePreset, label: '近30天' },
  { key: 'quarter' as RangePreset, label: '近90天' },
  { key: 'year' as RangePreset, label: '近1年' },
  { key: 'custom' as RangePreset, label: '自定义' },
]

const Stats = memo(function Stats({ todos, onClose }: StatsProps) {
  const [rangePreset, setRangePreset] = useState<RangePreset>('month')
  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')
  const [showStartPicker, setShowStartPicker] = useState(false)
  const [showEndPicker, setShowEndPicker] = useState(false)
  const [startCalendarMonth, setStartCalendarMonth] = useState(new Date())
  const [endCalendarMonth, setEndCalendarMonth] = useState(new Date())

  // 计算时间范围
  const dateRange = useMemo(() => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    
    if (rangePreset === 'custom') {
      return {
        start: customStartDate ? new Date(customStartDate).getTime() : 0,
        end: customEndDate ? new Date(customEndDate).getTime() + 24 * 60 * 60 * 1000 - 1 : Date.now(),
        label: customStartDate && customEndDate 
          ? `${customStartDate.replace(/-/g, '/')} - ${customEndDate.replace(/-/g, '/')}`
          : '请选择日期范围'
      }
    }
    
    const days = rangePreset === 'week' ? 7 : rangePreset === 'month' ? 30 : rangePreset === 'quarter' ? 90 : 365
    return {
      start: today.getTime() - days * 24 * 60 * 60 * 1000,
      end: Date.now(),
      label: RANGE_PRESETS.find(p => p.key === rangePreset)?.label || ''
    }
  }, [rangePreset, customStartDate, customEndDate])

  const stats = useMemo(() => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const { start: rangeStart, end: rangeEnd } = dateRange

    const completed = todos.filter(t => t.completed)
    const active = todos.filter(t => !t.completed)
    
    // 范围内完成
    const completedInRange = completed.filter(t => 
      t.completedAt && t.completedAt >= rangeStart && t.completedAt <= rangeEnd
    )
    
    // 范围内创建
    const createdInRange = todos.filter(t => 
      t.createdAt >= rangeStart && t.createdAt <= rangeEnd
    )
    
    // 按优先级分布
    const byPriority = {
      high: active.filter(t => t.priority === 'high').length,
      medium: active.filter(t => t.priority === 'medium').length,
      low: active.filter(t => t.priority === 'low').length,
    }

    // 逾期任务
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const overdue = active.filter(t => t.dueDate && t.dueDate < todayStr)

    // 今日到期
    const dueToday = active.filter(t => t.dueDate === todayStr)

    // 完成率
    const completionRate = todos.length > 0 ? Math.round((completed.length / todos.length) * 100) : 0

    // 范围内每日完成数
    const dayCount = Math.ceil((rangeEnd - rangeStart) / (24 * 60 * 60 * 1000))
    const dailyCompleted: { date: string; count: number }[] = []
    for (let i = dayCount - 1; i >= 0; i--) {
      const dayStart = today - i * 24 * 60 * 60 * 1000
      const dayEnd = dayStart + 24 * 60 * 60 * 1000
      if (dayStart >= rangeStart) {
        const count = completed.filter(t => t.completedAt && t.completedAt >= dayStart && t.completedAt < dayEnd).length
        const d = new Date(dayStart)
        dailyCompleted.push({ 
          date: `${d.getMonth() + 1}/${d.getDate()}`,
          count 
        })
      }
    }

    return {
      total: todos.length,
      completed: completed.length,
      active: active.length,
      completedInRange: completedInRange.length,
      createdInRange: createdInRange.length,
      byPriority,
      overdue: overdue.length,
      dueToday: dueToday.length,
      completionRate,
      dailyCompleted,
    }
  }, [todos, dateRange])

  const maxDaily = Math.max(...stats.dailyCompleted.map(d => d.count), 1)

  // 渲染迷你日历
  const renderMiniCalendar = useCallback((
    selectedDate: string,
    onSelect: (date: string) => void,
    calendarMonth: Date,
    setCalendarMonth: (d: Date) => void,
    onClose: () => void
  ) => {
    const year = calendarMonth.getFullYear()
    const month = calendarMonth.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const todayStr = getTodayString()
    
    return (
      <div className="stats-date-picker">
        <div className="quick-dates">
          <button onClick={() => { onSelect(getTodayString()); onClose() }}>今天</button>
          <button onClick={() => {
            const d = new Date()
            d.setDate(d.getDate() - 7)
            onSelect(getDateString(d.getTime()))
            onClose()
          }}>7天前</button>
          <button onClick={() => {
            const d = new Date()
            d.setDate(d.getDate() - 30)
            onSelect(getDateString(d.getTime()))
            onClose()
          }}>30天前</button>
        </div>
        <div className="mini-calendar">
          <div className="mini-calendar-nav">
            <button onClick={() => setCalendarMonth(new Date(year, month - 1))}>‹</button>
            <span>{year}年{month + 1}月</span>
            <button onClick={() => setCalendarMonth(new Date(year, month + 1))}>›</button>
          </div>
          <div className="mini-calendar-weekdays">
            {['日', '一', '二', '三', '四', '五', '六'].map(d => <span key={d}>{d}</span>)}
          </div>
          <div className="mini-calendar-days">
            {Array(firstDay).fill(null).map((_, i) => <span key={`e-${i}`} className="empty" />)}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => {
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
              const isToday = dateStr === todayStr
              const isSelected = dateStr === selectedDate
              const isFuture = new Date(dateStr) > new Date()
              return (
                <button
                  key={d}
                  className={`day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${isFuture ? 'future' : ''}`}
                  onClick={() => { onSelect(dateStr); onClose() }}
                  disabled={isFuture}
                >
                  {d}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    )
  }, [])

  return (
    <div className="stats-panel">
      <div className="stats-header">
        <h2>📊 统计</h2>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>

      {/* 时间范围选择 */}
      <div className="stats-range-section">
        <div className="range-presets">
          {RANGE_PRESETS.map(preset => (
            <button
              key={preset.key}
              className={`range-btn ${rangePreset === preset.key ? 'active' : ''}`}
              onClick={() => setRangePreset(preset.key)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        
        {rangePreset === 'custom' && (
          <div className="custom-range">
            <div className="date-field">
              <label>开始</label>
              <button 
                className={`date-btn ${customStartDate ? 'has-date' : ''} ${showStartPicker ? 'active' : ''}`}
                onClick={() => { setShowStartPicker(!showStartPicker); setShowEndPicker(false) }}
              >
                {customStartDate ? customStartDate.replace(/-/g, '/') : '选择日期'}
              </button>
            </div>
            <span className="range-separator">至</span>
            <div className="date-field">
              <label>结束</label>
              <button 
                className={`date-btn ${customEndDate ? 'has-date' : ''} ${showEndPicker ? 'active' : ''}`}
                onClick={() => { setShowEndPicker(!showEndPicker); setShowStartPicker(false) }}
              >
                {customEndDate ? customEndDate.replace(/-/g, '/') : '选择日期'}
              </button>
            </div>
          </div>
        )}
        
        {/* 日期选择器 - 放在 stats-range-section 内，覆盖整个区域 */}
        {showStartPicker && renderMiniCalendar(
          customStartDate,
          setCustomStartDate,
          startCalendarMonth,
          setStartCalendarMonth,
          () => setShowStartPicker(false)
        )}
        {showEndPicker && renderMiniCalendar(
          customEndDate,
          setCustomEndDate,
          endCalendarMonth,
          setEndCalendarMonth,
          () => setShowEndPicker(false)
        )}
      </div>

      {/* 概览 */}
      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">总任务</div>
        </div>
        <div className="stat-card">
          <div className="stat-value completed">{stats.completed}</div>
          <div className="stat-label">已完成</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.active}</div>
          <div className="stat-label">进行中</div>
        </div>
        <div className="stat-card">
          <div className="stat-value rate">{stats.completionRate}%</div>
          <div className="stat-label">完成率</div>
        </div>
      </div>

      {/* 截止日期状态 */}
      {(stats.overdue > 0 || stats.dueToday > 0) && (
        <div className="due-status">
          {stats.overdue > 0 && (
            <div className="due-item overdue">
              <span className="due-icon">⚠️</span>
              <span>{stats.overdue} 个任务已逾期</span>
            </div>
          )}
          {stats.dueToday > 0 && (
            <div className="due-item today">
              <span className="due-icon">📅</span>
              <span>{stats.dueToday} 个任务今日到期</span>
            </div>
          )}
        </div>
      )}

      {/* 范围内趋势 */}
      <div className="stats-section">
        <div className="section-title">完成趋势</div>
        <div className="chart-container">
          <div className="bar-chart">
            {stats.dailyCompleted.map((item, i) => (
              <div key={i} className="bar-wrapper">
                <div 
                  className={`bar ${i === stats.dailyCompleted.length - 1 ? 'today' : ''}`} 
                  style={{ height: `${(item.count / maxDaily) * 100}%` }}
                >
                  {item.count > 0 && <span className="bar-value">{item.count}</span>}
                </div>
                <div className="bar-label">{item.date}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="week-summary">
          {dateRange.label}：完成 <strong>{stats.completedInRange}</strong> 个 · 
          创建 <strong>{stats.createdInRange}</strong> 个
        </div>
      </div>

      {/* 优先级分布 */}
      <div className="stats-section">
        <div className="section-title">待办任务优先级</div>
        <div className="priority-bars">
          {(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => {
            const count = stats.byPriority[p]
            const total = stats.active || 1
            const percent = Math.round((count / total) * 100)
            return (
              <div key={p} className="priority-bar-row">
                <div className="priority-label">
                  <span style={{ color: PRIORITY_CONFIG[p].color }}>{PRIORITY_CONFIG[p].icon}</span>
                  <span>{PRIORITY_CONFIG[p].label}</span>
                </div>
                <div className="priority-bar-bg">
                  <div 
                    className="priority-bar-fill" 
                    style={{ 
                      width: `${percent}%`,
                      backgroundColor: PRIORITY_CONFIG[p].color 
                    }} 
                  />
                </div>
                <div className="priority-count">{count}</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
})

export default Stats

