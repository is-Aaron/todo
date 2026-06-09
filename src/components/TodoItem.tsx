import { useState, useRef, useEffect, useMemo, memo, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Todo, Priority, PRIORITY_CONFIG } from '../types'
import { formatTime, formatDueDate, getTodayString } from '../utils'

interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onEdit: (id: string, newText: string) => void
  onSetPriority: (id: string, priority: Priority) => void
  onSetDueDate: (id: string, dueDate: string | undefined) => void
}

const TodoItem = memo(function TodoItem({ todo, onToggle, onDelete, onEdit, onSetPriority, onSetDueDate }: TodoItemProps) {
  const [showEditModal, setShowEditModal] = useState(false)
  const [editText, setEditText] = useState(todo.text)
  const [editPriority, setEditPriority] = useState<Priority>(todo.priority || 'medium')
  const [editDueDate, setEditDueDate] = useState(todo.dueDate || '')
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [calendarMonth, setCalendarMonth] = useState(new Date())
  const [isDeleting, setIsDeleting] = useState(false)
  const [isComposing, setIsComposing] = useState(false) // 输入法组合状态
  const inputRef = useRef<HTMLInputElement>(null)

  const priority = todo.priority || 'medium'
  const priorityConfig = PRIORITY_CONFIG[priority]
  
  // 缓存时间格式化结果
  const formattedCreatedAt = useMemo(() => formatTime(todo.createdAt), [todo.createdAt])
  const formattedCompletedAt = useMemo(() => todo.completedAt ? formatTime(todo.completedAt) : null, [todo.completedAt])
  const dueDateInfo = useMemo(() => todo.dueDate ? formatDueDate(todo.dueDate) : null, [todo.dueDate])

  useEffect(() => {
    if (showEditModal && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [showEditModal])

  // 打开编辑弹窗时重置表单
  const openEditModal = useCallback(() => {
    setEditText(todo.text)
    setEditPriority(todo.priority || 'medium')
    setEditDueDate(todo.dueDate || '')
    setShowEditModal(true)
  }, [todo.text, todo.priority, todo.dueDate])

  // 保存编辑
  const handleSave = useCallback(() => {
    if (editText.trim()) {
      if (editText.trim() !== todo.text) {
        onEdit(todo.id, editText.trim())
      }
      if (editPriority !== todo.priority) {
        onSetPriority(todo.id, editPriority)
      }
      if (editDueDate !== (todo.dueDate || '')) {
        onSetDueDate(todo.id, editDueDate || undefined)
      }
    }
    setShowEditModal(false)
  }, [editText, editPriority, editDueDate, todo, onEdit, onSetPriority, onSetDueDate])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isComposing) handleSave()
    else if (e.key === 'Escape') setShowEditModal(false)
  }, [handleSave, isComposing])

  const handleDelete = useCallback(() => {
    setIsDeleting(true)
    setTimeout(() => onDelete(todo.id), 200)
  }, [onDelete, todo.id])
  
  // 缓存 toggle 处理器
  const handleToggle = useCallback(() => onToggle(todo.id), [onToggle, todo.id])

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''} ${isDeleting ? 'deleting' : ''}`}>
      {/* 复选框 */}
      <label className="checkbox">
        <input type="checkbox" checked={todo.completed} onChange={handleToggle} />
        <span className="checkmark" style={{ borderColor: priorityConfig.color }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      </label>

      {/* 内容区 */}
      <div className="content">
        <div className="text-row">
          <span className="text">{todo.text}</span>
        </div>
        <div className="meta">
          {/* 优先级标签 */}
          <span className="priority-tag" style={{ color: priorityConfig.color }}>
            {priorityConfig.icon} {priorityConfig.label}
          </span>
          
          {/* 创建时间 */}
          <span className="time-tag">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            {formattedCreatedAt}
          </span>
          
          {/* 截止日期 */}
          {dueDateInfo && !todo.completed && (
            <span className={`due-tag ${dueDateInfo.status}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {dueDateInfo.text}
            </span>
          )}
          
          {/* 完成时间 */}
          {todo.completedAt && (
            <span className="completed-tag">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              完成于 {formattedCompletedAt}
            </span>
          )}
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="actions">
        <button className="action-btn edit" onClick={openEditModal} title="编辑">
          ✏️
        </button>
        <button className="action-btn delete" onClick={handleDelete} title="删除">
          🗑️
        </button>
      </div>

      {/* 编辑弹窗 - 使用 Portal 渲染到 body */}
      {showEditModal && createPortal(
        <>
          <div className="modal-overlay" onClick={() => setShowEditModal(false)} />
          <div className="edit-modal">
            <div className="modal-header">
              <h3>✏️ 编辑任务</h3>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              {/* 任务内容 */}
              <div className="form-group">
                <label>任务内容</label>
                <input
                  ref={inputRef}
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onCompositionStart={() => setIsComposing(true)}
                  onCompositionEnd={() => setIsComposing(false)}
                  onKeyDown={handleKeyDown}
                  placeholder="输入任务内容..."
                />
              </div>

              {/* 优先级 */}
              <div className="form-group">
                <label>优先级</label>
                <div className="priority-options">
                  {(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => (
                    <button
                      key={p}
                      className={`priority-chip ${editPriority === p ? 'active' : ''}`}
                      onClick={() => setEditPriority(p)}
                      style={{ '--chip-color': PRIORITY_CONFIG[p].color } as React.CSSProperties}
                    >
                      {PRIORITY_CONFIG[p].icon} {PRIORITY_CONFIG[p].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 截止日期 */}
              <div className="form-group date-picker-group">
                <label>截止日期</label>
                <div className="date-picker-wrapper">
                  <button 
                    className={`date-picker-btn ${editDueDate ? 'has-date' : ''}`}
                    onClick={() => setShowDatePicker(!showDatePicker)}
                  >
                    <span className="date-icon">📅</span>
                    <span className="date-text">
                      {editDueDate ? (() => {
                        const [, month, day] = editDueDate.split('-')
                        return `${parseInt(month)}月${parseInt(day)}日`
                      })() : '选择日期'}
                    </span>
                    {editDueDate && (
                      <span 
                        className="date-clear" 
                        onClick={(e) => { e.stopPropagation(); setEditDueDate('') }}
                      >×</span>
                    )}
                  </button>

                  {showDatePicker && (
                    <div className="date-picker-dropdown">
                      {/* 快捷日期按钮 */}
                      <div className="quick-dates">
                        <button 
                          className={editDueDate === getTodayString() ? 'active' : ''}
                          onClick={() => { setEditDueDate(getTodayString()); setShowDatePicker(false) }}
                        >今天</button>
                        <button onClick={() => {
                          const tomorrow = new Date()
                          tomorrow.setDate(tomorrow.getDate() + 1)
                          setEditDueDate(`${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`)
                          setShowDatePicker(false)
                        }}>明天</button>
                        <button onClick={() => {
                          const nextWeek = new Date()
                          nextWeek.setDate(nextWeek.getDate() + 7)
                          setEditDueDate(`${nextWeek.getFullYear()}-${String(nextWeek.getMonth() + 1).padStart(2, '0')}-${String(nextWeek.getDate()).padStart(2, '0')}`)
                          setShowDatePicker(false)
                        }}>下周</button>
                      </div>

                      {/* 迷你日历 */}
                      <div className="mini-calendar">
                        <div className="mini-calendar-nav">
                          <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1))}>
                            ‹
                          </button>
                          <span>{calendarMonth.getFullYear()}年{calendarMonth.getMonth() + 1}月</span>
                          <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1))}>
                            ›
                          </button>
                        </div>
                        <div className="mini-calendar-weekdays">
                          {['日', '一', '二', '三', '四', '五', '六'].map(d => <span key={d}>{d}</span>)}
                        </div>
                        <div className="mini-calendar-days">
                          {(() => {
                            const year = calendarMonth.getFullYear()
                            const month = calendarMonth.getMonth()
                            const firstDay = new Date(year, month, 1).getDay()
                            const daysInMonth = new Date(year, month + 1, 0).getDate()
                            const todayStr = getTodayString()
                            
                            const days = []
                            for (let i = 0; i < firstDay; i++) {
                              days.push(<span key={`empty-${i}`} className="empty" />)
                            }
                            for (let d = 1; d <= daysInMonth; d++) {
                              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
                              const isToday = dateStr === todayStr
                              const isSelected = dateStr === editDueDate
                              const isPast = new Date(dateStr) < new Date(todayStr)
                              days.push(
                                <button
                                  key={d}
                                  className={`day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${isPast ? 'past' : ''}`}
                                  onClick={() => { setEditDueDate(dateStr); setShowDatePicker(false) }}
                                >
                                  {d}
                                </button>
                              )
                            }
                            return days
                          })()}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowEditModal(false)}>取消</button>
              <button className="save-btn" onClick={handleSave}>保存</button>
            </div>
          </div>
        </>,
        document.body
      )}
    </div>
  )
})

export default TodoItem
