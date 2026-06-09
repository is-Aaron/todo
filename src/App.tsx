import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Todo, Priority, SortBy, PRIORITY_CONFIG } from './types'
import TodoItem from './components/TodoItem'
import Calendar from './components/Calendar'
import Stats from './components/Stats'
import { throttle, debounce, getDateString, getTodayString } from './utils'

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [inputValue, setInputValue] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [newTodoPriority, setNewTodoPriority] = useState<Priority>('medium')
  const [newTodoDueDate, setNewTodoDueDate] = useState<string>('')
  const [showPriorityPicker, setShowPriorityPicker] = useState(false)
  const [showCalendar, setShowCalendar] = useState(false)
  const [showStats, setShowStats] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortBy>('created')
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [deletedTodos, setDeletedTodos] = useState<Todo[]>([]) // 撤销栈
  const [showUndoToast, setShowUndoToast] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [tempSearchQuery, setTempSearchQuery] = useState('') // 临时搜索词（未确认）
  const [isSearchComposing, setIsSearchComposing] = useState(false) // 搜索输入法组合状态
  const [showDueDatePicker, setShowDueDatePicker] = useState(false) // 截止日期选择器
  const [dueDateMonth, setDueDateMonth] = useState(new Date()) // 日期选择器的当前月份
  const [showScrollTop, setShowScrollTop] = useState(false) // 返回顶部按钮
  const [showClearConfirm, setShowClearConfirm] = useState(false) // 清除确认弹窗
  const [isComposing, setIsComposing] = useState(false) // 输入法组合状态
  
  const priorityPickerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // 主题效果
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // 滚动监听 - 显示返回顶部按钮（节流优化）
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    
    const handleScroll = throttle(() => {
      setShowScrollTop(container.scrollTop > 200)
    }, 100)
    
    container.addEventListener('scroll', handleScroll)
    return () => container.removeEventListener('scroll', handleScroll)
  }, [])

  // 返回顶部
  const scrollToTop = useCallback(() => {
    containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // 快捷键支持
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ⌘/Ctrl + N: 新建任务（聚焦输入框）
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault()
        inputRef.current?.focus()
      }
      // ⌘/Ctrl + F: 搜索
      if ((e.metaKey || e.ctrlKey) && e.key === 'f') {
        e.preventDefault()
        setTempSearchQuery(searchQuery) // 保留当前搜索词
        setShowSearch(true)
        setTimeout(() => searchRef.current?.focus(), 50)
      }
      // ⌘/Ctrl + Z: 撤销删除
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && deletedTodos.length > 0) {
        e.preventDefault()
        undoDelete()
      }
      // ⌘/Ctrl + 1/2/3: 切换过滤器
      if ((e.metaKey || e.ctrlKey) && e.key === '1') {
        e.preventDefault()
        setFilter('all')
      }
      if ((e.metaKey || e.ctrlKey) && e.key === '2') {
        e.preventDefault()
        setFilter('active')
      }
      if ((e.metaKey || e.ctrlKey) && e.key === '3') {
        e.preventDefault()
        setFilter('completed')
      }
      // Escape: 关闭弹窗
      if (e.key === 'Escape') {
        setShowCalendar(false)
        setShowStats(false)
        setShowSettings(false)
        setShowPriorityPicker(false)
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [deletedTodos])

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (priorityPickerRef.current && !priorityPickerRef.current.contains(e.target as Node)) {
        setShowPriorityPicker(false)
      }
    }
    if (showPriorityPicker) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showPriorityPicker])

  // 加载数据和设置
  useEffect(() => {
    const loadData = async () => {
      if (window.electronAPI) {
        const savedTodos = await window.electronAPI.loadTodos()
        setTodos(savedTodos || [])
      } else {
        const saved = localStorage.getItem('todos')
        if (saved) setTodos(JSON.parse(saved))
      }
      // 加载设置
      const savedTheme = localStorage.getItem('theme') as 'dark' | 'light'
      if (savedTheme) setTheme(savedTheme)
      const savedSort = localStorage.getItem('sortBy') as SortBy
      if (savedSort) setSortBy(savedSort)
    }
    loadData()
  }, [])

  // 保存数据（使用防抖减少写入频率）
  const debouncedSave = useMemo(() => debounce(async (newTodos: Todo[]) => {
    if (window.electronAPI) {
      await window.electronAPI.saveTodos(newTodos)
    } else {
      localStorage.setItem('todos', JSON.stringify(newTodos))
    }
  }, 300), [])

  const saveTodos = useCallback((newTodos: Todo[]) => {
    debouncedSave(newTodos)
  }, [debouncedSave])

  // 添加 todo
  const addTodo = useCallback(() => {
    if (!inputValue.trim()) return

    const newTodo: Todo = {
      id: uuidv4(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
      priority: newTodoPriority,
      dueDate: newTodoDueDate || undefined,
      order: todos.length,
    }

    const newTodos = [newTodo, ...todos]
    setTodos(newTodos)
    saveTodos(newTodos)
    setInputValue('')
    setNewTodoDueDate('')
  }, [inputValue, newTodoPriority, newTodoDueDate, todos, saveTodos])

  // 切换完成状态
  const toggleTodo = useCallback((id: string) => {
    setTodos(prev => {
      const newTodos = prev.map((todo) => {
        if (todo.id === id) {
          const newCompleted = !todo.completed
          return {
            ...todo,
            completed: newCompleted,
            completedAt: newCompleted ? Date.now() : undefined,
          }
        }
        return todo
      })
      saveTodos(newTodos)
      return newTodos
    })
  }, [saveTodos])

  // 删除 todo（支持撤销）
  const deleteTodo = useCallback((id: string) => {
    setTodos(prev => {
      const todoToDelete = prev.find(t => t.id === id)
      if (todoToDelete) {
        setDeletedTodos(deleted => [...deleted, todoToDelete])
        setShowUndoToast(true)
        setTimeout(() => setShowUndoToast(false), 4000)
      }
      const newTodos = prev.filter((todo) => todo.id !== id)
      saveTodos(newTodos)
      return newTodos
    })
  }, [saveTodos])

  // 撤销删除
  const undoDelete = useCallback(() => {
    setDeletedTodos(prev => {
      if (prev.length === 0) return prev
      const lastDeleted = prev[prev.length - 1]
      setTodos(currentTodos => {
        const newTodos = [lastDeleted, ...currentTodos]
        saveTodos(newTodos)
        return newTodos
      })
      setShowUndoToast(false)
      return prev.slice(0, -1)
    })
  }, [saveTodos])

  // 编辑 todo
  const editTodo = useCallback((id: string, newText: string) => {
    setTodos(prev => {
      const newTodos = prev.map((todo) =>
        todo.id === id ? { ...todo, text: newText } : todo
      )
      saveTodos(newTodos)
      return newTodos
    })
  }, [saveTodos])

  // 设置优先级
  const setPriority = useCallback((id: string, priority: Priority) => {
    setTodos(prev => {
      const newTodos = prev.map((todo) =>
        todo.id === id ? { ...todo, priority } : todo
      )
      saveTodos(newTodos)
      return newTodos
    })
  }, [saveTodos])

  // 设置截止日期
  const setDueDate = useCallback((id: string, dueDate: string | undefined) => {
    setTodos(prev => {
      const newTodos = prev.map((todo) =>
        todo.id === id ? { ...todo, dueDate } : todo
      )
      saveTodos(newTodos)
      return newTodos
    })
  }, [saveTodos])

  // 清除已完成（需要确认）
  const handleClearCompleted = useCallback(() => {
    setShowClearConfirm(true)
  }, [])

  const confirmClearCompleted = useCallback(() => {
    setTodos(prev => {
      const completedTodos = prev.filter((todo) => todo.completed)
      setDeletedTodos(deleted => [...deleted, ...completedTodos])
      const newTodos = prev.filter((todo) => !todo.completed)
      saveTodos(newTodos)
      return newTodos
    })
    setShowClearConfirm(false)
  }, [saveTodos])

  // 导出数据
  const exportData = useCallback(() => {
    const data = JSON.stringify(todos, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `todo-backup-${getTodayString()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [todos])

  // 导入数据
  const importData = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string)
        if (Array.isArray(imported)) {
          setTodos(imported)
          saveTodos(imported)
          alert(`成功导入 ${imported.length} 个任务！`)
        }
      } catch {
        alert('导入失败：文件格式不正确')
      }
    }
    reader.readAsText(file)
    e.target.value = '' // 重置 input
  }, [saveTodos])

  // 处理日期选择
  const handleSelectDate = useCallback((date: string | null) => {
    setSelectedDate(date)
    if (date) setShowCalendar(false)
  }, [])

  // 切换排序
  const handleSortChange = useCallback((newSortBy: SortBy) => {
    setSortBy(newSortBy)
    localStorage.setItem('sortBy', newSortBy)
    setShowSettings(false)
  }, [])

  // 缓存今天的日期字符串
  const todayString = useMemo(() => getTodayString(), [])

  // 排序 todos（使用 useMemo 缓存排序函数）
  // 默认排序：未完成在上，已完成在下
  // 未完成按：截止日期 > 优先级 > 创建时间
  // 已完成按：完成时间（最近完成的在上）
  const sortTodos = useCallback((todosToSort: Todo[]): Todo[] => {
    const sorted = [...todosToSort]
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    
    // 默认智能排序
    if (sortBy === 'created') {
      sorted.sort((a, b) => {
        // 1. 未完成在上，已完成在下
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1
        }
        
        // 2. 已完成的按完成时间排序（最近完成的在上）
        if (a.completed && b.completed) {
          return (b.completedAt || 0) - (a.completedAt || 0)
        }
        
        // 3. 未完成的按截止日期、优先级、创建时间排序
        // 3.1 有截止日期的优先（更紧急的在上）
        if (a.dueDate !== b.dueDate) {
          if (!a.dueDate) return 1
          if (!b.dueDate) return -1
          const dueDateCompare = a.dueDate.localeCompare(b.dueDate)
          if (dueDateCompare !== 0) return dueDateCompare
        }
        
        // 3.2 同截止日期按优先级排序
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority]
        }
        
        // 3.3 同优先级按创建时间排序（最新的在上）
        return b.createdAt - a.createdAt
      })
    } else if (sortBy === 'priority') {
      sorted.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      })
    } else if (sortBy === 'dueDate') {
      sorted.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1
        if (!a.dueDate && !b.dueDate) return 0
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return a.dueDate.localeCompare(b.dueDate)
      })
    }
    
    return sorted
  }, [sortBy])

  // 过滤并排序 todos（使用 useMemo 缓存）
  const filteredTodos = useMemo(() => sortTodos(
    todos.filter((todo) => {
      if (filter === 'active' && todo.completed) return false
      if (filter === 'completed' && !todo.completed) return false
      if (searchQuery.trim()) {
        if (!todo.text.toLowerCase().includes(searchQuery.toLowerCase())) return false
      }
      if (selectedDate) {
        const createdDate = getDateString(todo.createdAt)
        const completedDate = todo.completedAt ? getDateString(todo.completedAt) : null
        if (createdDate !== selectedDate && completedDate !== selectedDate) return false
      }
      return true
    })
  ), [todos, filter, searchQuery, selectedDate, sortTodos])

  // 按日期分组（使用 useMemo 缓存）
  const groupedTodos = useMemo(() => selectedDate ? {
    created: filteredTodos.filter(todo => getDateString(todo.createdAt) === selectedDate),
    completed: filteredTodos.filter(todo => todo.completedAt && getDateString(todo.completedAt) === selectedDate),
  } : null, [selectedDate, filteredTodos])

  // 统计数据（使用 useMemo 缓存）
  const activeTodoCount = useMemo(() => todos.filter((todo) => !todo.completed).length, [todos])
  const completedTodoCount = useMemo(() => todos.filter((todo) => todo.completed).length, [todos])
  const overdueTodos = useMemo(() => todos.filter(t => t.dueDate && !t.completed && t.dueDate < todayString), [todos, todayString])

  return (
    <div className={`app ${theme}`}>
      <div className="titlebar" />

      <div className="container" ref={containerRef}>
        {/* 头部 */}
        <header className="header">
          <div className="header-top">
            {/* 左侧：标题 + 状态 */}
            <div className="header-left">
              <h1>Todo</h1>
              <span className="task-status">
                {overdueTodos.length > 0 
                  ? <span className="status-badge overdue">{overdueTodos.length} 逾期</span>
                  : activeTodoCount === 0 
                    ? <span className="status-badge done">🎉 全部完成</span> 
                    : <span className="status-badge">{activeTodoCount} 待办</span>}
              </span>
            </div>

            {/* 右侧：功能按钮 */}
            <div className="header-actions">
              {/* 搜索 */}
              <div className="search-wrapper">
                <button 
                  className={`icon-btn ${searchQuery ? 'has-query' : ''}`} 
                  onClick={() => setShowSearch(true)}
                  title="搜索 (⌘F)"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.35-4.35" />
                  </svg>
                </button>
              </div>

              {/* 日历 */}
              <div className="calendar-wrapper">
                <button 
                  className={`icon-btn ${showCalendar ? 'active' : ''}`}
                  onClick={() => { setShowCalendar(!showCalendar); setShowStats(false); setShowSettings(false) }}
                  title="日历 (Calendar)"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </button>
                {showCalendar && (
                  <>
                    <div className="calendar-overlay" onClick={() => setShowCalendar(false)} />
                    <div className="calendar-popup">
                      <Calendar todos={todos} selectedDate={selectedDate} onSelectDate={handleSelectDate} />
                    </div>
                  </>
                )}
              </div>

              {/* 设置 */}
              <div className="settings-wrapper">
                <button 
                  className={`icon-btn ${showSettings ? 'active' : ''}`}
                  onClick={() => { setShowSettings(!showSettings); setShowCalendar(false); setShowStats(false) }}
                  title="设置"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                </button>
                {showSettings && (
                  <>
                    <div className="popup-overlay" onClick={() => setShowSettings(false)} />
                    <div className="settings-popup">
                      <div className="settings-header">
                        <span className="settings-title">⚙️ 设置</span>
                        <button className="close-btn" onClick={() => setShowSettings(false)}>×</button>
                      </div>
                      <div className="settings-section">
                        <div className="settings-label">🎨 主题</div>
                        <div className="theme-toggle">
                          <button className={theme === 'dark' ? 'active' : ''} onClick={() => { setTheme('dark'); localStorage.setItem('theme', 'dark') }}>🌙 暗色</button>
                          <button className={theme === 'light' ? 'active' : ''} onClick={() => { setTheme('light'); localStorage.setItem('theme', 'light') }}>☀️ 亮色</button>
                        </div>
                      </div>
                      <div className="settings-section">
                        <div className="settings-label">📊 排序方式</div>
                        <div className="sort-options">
                          <button className={sortBy === 'created' ? 'active' : ''} onClick={() => handleSortChange('created')}>时间</button>
                          <button className={sortBy === 'priority' ? 'active' : ''} onClick={() => handleSortChange('priority')}>优先级</button>
                          <button className={sortBy === 'dueDate' ? 'active' : ''} onClick={() => handleSortChange('dueDate')}>截止</button>
                        </div>
                      </div>
                      <div className="settings-section">
                        <div className="settings-label">💾 数据管理</div>
                        <div className="data-actions">
                          <button onClick={exportData}>📤 导出</button>
                          <label className="import-btn">
                            📥 导入
                            <input type="file" accept=".json" onChange={importData} hidden />
                          </label>
                        </div>
                      </div>
                      <div className="settings-section shortcuts">
                        <div className="settings-label">⌨️ 快捷键</div>
                        <div className="shortcut-list">
                          <div><kbd>⌘N</kbd> 新建</div>
                          <div><kbd>⌘F</kbd> 搜索</div>
                          <div><kbd>⌘Z</kbd> 撤销</div>
                          <div><kbd>Esc</kbd> 关闭</div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* 统计 - 右侧抽屉 */}
              <div className="stats-wrapper">
                <button 
                  className={`icon-btn ${showStats ? 'active' : ''}`}
                  onClick={() => { setShowStats(!showStats); setShowCalendar(false); setShowSettings(false) }}
                  title="统计"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 20V10" /><path d="M12 20V4" /><path d="M6 20v-6" />
                  </svg>
                </button>
                {showStats && (
                  <>
                    <div className="popup-overlay" onClick={() => setShowStats(false)} />
                    <div className="stats-popup">
                      <Stats todos={todos} onClose={() => setShowStats(false)} />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* 输入区域 */}
        <div className="input-card">
          <div className="input-wrapper">
            <div className="priority-picker" ref={priorityPickerRef}>
              <button
                className={`priority-toggle priority-${newTodoPriority}`}
                onClick={() => setShowPriorityPicker(!showPriorityPicker)}
                title="优先级"
              >
                {PRIORITY_CONFIG[newTodoPriority].icon}
              </button>
              {showPriorityPicker && (
                <div className="priority-dropdown">
                  {(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => (
                    <button
                      key={p}
                      className={`priority-option ${newTodoPriority === p ? 'active' : ''}`}
                      onClick={() => { setNewTodoPriority(p); setShowPriorityPicker(false) }}
                    >
                      <span style={{ color: PRIORITY_CONFIG[p].color }}>{PRIORITY_CONFIG[p].icon}</span>
                      <span>{PRIORITY_CONFIG[p].label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <input
              ref={inputRef}
              type="text"
              className="todo-input"
              placeholder="添加任务... (⌘N)"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onCompositionStart={() => setIsComposing(true)}
              onCompositionEnd={() => setIsComposing(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isComposing) {
                  addTodo()
                }
              }}
            />

            <div className="due-date-wrapper">
              <button 
                className={`icon-btn due-date-btn ${newTodoDueDate ? 'has-date' : ''}`}
                onClick={() => setShowDueDatePicker(!showDueDatePicker)}
                title="设置截止日期"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                {newTodoDueDate && (
                  <span className="due-date-badge">
                    {(() => {
                      const [, month, day] = newTodoDueDate.split('-')
                      return `${parseInt(month)}/${parseInt(day)}`
                    })()}
                  </span>
                )}
              </button>
              
              {showDueDatePicker && (
                <>
                  <div className="popup-overlay" onClick={() => setShowDueDatePicker(false)} />
                  <div className="due-date-popup">
                    <div className="popup-header">
                      <span>📅 设置截止日期</span>
                      <button className="close-btn" onClick={() => setShowDueDatePicker(false)}>×</button>
                    </div>
                    <div className="popup-content">
                      {/* 快捷日期按钮 */}
                      <div className="quick-dates">
                        <button 
                          className={newTodoDueDate === `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}` ? 'active' : ''}
                          onClick={() => {
                            const today = new Date()
                            setNewTodoDueDate(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`)
                            setShowDueDatePicker(false)
                          }}>今天</button>
                        <button onClick={() => {
                          const tomorrow = new Date()
                          tomorrow.setDate(tomorrow.getDate() + 1)
                          setNewTodoDueDate(`${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`)
                          setShowDueDatePicker(false)
                        }}>明天</button>
                        <button onClick={() => {
                          const nextWeek = new Date()
                          nextWeek.setDate(nextWeek.getDate() + 7)
                          setNewTodoDueDate(`${nextWeek.getFullYear()}-${String(nextWeek.getMonth() + 1).padStart(2, '0')}-${String(nextWeek.getDate()).padStart(2, '0')}`)
                          setShowDueDatePicker(false)
                        }}>下周</button>
                      </div>

                      {/* 日历导航 */}
                      <div className="mini-calendar">
                        <div className="mini-calendar-nav">
                          <button onClick={() => setDueDateMonth(new Date(dueDateMonth.getFullYear(), dueDateMonth.getMonth() - 1))}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
                          </button>
                          <span>{dueDateMonth.getFullYear()}年{dueDateMonth.getMonth() + 1}月</span>
                          <button onClick={() => setDueDateMonth(new Date(dueDateMonth.getFullYear(), dueDateMonth.getMonth() + 1))}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                          </button>
                        </div>
                        <div className="mini-calendar-weekdays">
                          {['日', '一', '二', '三', '四', '五', '六'].map(d => <span key={d}>{d}</span>)}
                        </div>
                        <div className="mini-calendar-days">
                          {(() => {
                            const year = dueDateMonth.getFullYear()
                            const month = dueDateMonth.getMonth()
                            const firstDay = new Date(year, month, 1).getDay()
                            const daysInMonth = new Date(year, month + 1, 0).getDate()
                            const today = new Date()
                            const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
                            
                            const days = []
                            // 空白填充
                            for (let i = 0; i < firstDay; i++) {
                              days.push(<span key={`empty-${i}`} className="empty" />)
                            }
                            // 日期
                            for (let d = 1; d <= daysInMonth; d++) {
                              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
                              const isToday = dateStr === todayStr
                              const isSelected = dateStr === newTodoDueDate
                              const isPast = new Date(dateStr) < new Date(todayStr)
                              days.push(
                                <button
                                  key={d}
                                  className={`day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${isPast ? 'past' : ''}`}
                                  onClick={() => {
                                    setNewTodoDueDate(dateStr)
                                    setShowDueDatePicker(false)
                                  }}
                                >
                                  {d}
                                </button>
                              )
                            }
                            return days
                          })()}
                        </div>
                      </div>

                      {newTodoDueDate && (
                        <button className="clear-date-btn" onClick={() => { setNewTodoDueDate(''); setShowDueDatePicker(false) }}>
                          清除截止日期
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <button className="add-btn" onClick={addTodo} disabled={!inputValue.trim()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        </div>

        {/* 过滤器 */}
        <div className="filter-bar">
          <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>全部</button>
          <button className={filter === 'active' ? 'active' : ''} onClick={() => setFilter('active')}>待办</button>
          <button className={filter === 'completed' ? 'active' : ''} onClick={() => setFilter('completed')}>完成</button>
        </div>

        {/* 日期筛选提示 */}
        {selectedDate && !showCalendar && (
          <div className="date-filter-banner">
            <span>📅 {selectedDate.split('-')[1]}月{selectedDate.split('-')[2]}日</span>
            <button onClick={() => setSelectedDate(null)}>清除</button>
          </div>
        )}

        {/* 任务列表 */}
        <div className="todo-list">
          {filteredTodos.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">{selectedDate ? '📅' : searchQuery ? '🔍' : filter === 'completed' ? '✨' : '📝'}</div>
              <p>{selectedDate ? '这一天没有任务' : searchQuery ? '没有匹配的任务' : filter === 'all' ? '开始添加任务吧！' : filter === 'active' ? '没有待办任务' : '还没有完成任务'}</p>
            </div>
          ) : selectedDate && groupedTodos ? (
            <>
              {groupedTodos.created.length > 0 && (
                <div className="todo-group">
                  <div className="group-header">
                    <span className="group-icon created">+</span>
                    <span className="group-title">创建</span>
                    <span className="group-count">{groupedTodos.created.length}</span>
                  </div>
                  {groupedTodos.created.map((todo) => (
                    <TodoItem key={todo.id} todo={todo} onToggle={toggleTodo} onDelete={deleteTodo} onEdit={editTodo} onSetPriority={setPriority} onSetDueDate={setDueDate} />
                  ))}
                </div>
              )}
              {groupedTodos.completed.length > 0 && (
                <div className="todo-group">
                  <div className="group-header">
                    <span className="group-icon completed">✓</span>
                    <span className="group-title">完成</span>
                    <span className="group-count">{groupedTodos.completed.length}</span>
                  </div>
                  {groupedTodos.completed.map((todo) => (
                    <TodoItem key={`c-${todo.id}`} todo={todo} onToggle={toggleTodo} onDelete={deleteTodo} onEdit={editTodo} onSetPriority={setPriority} onSetDueDate={setDueDate} />
                  ))}
                </div>
              )}
            </>
          ) : (
            filteredTodos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} onToggle={toggleTodo} onDelete={deleteTodo} onEdit={editTodo} onSetPriority={setPriority} onSetDueDate={setDueDate} />
            ))
          )}
        </div>

        {/* 底部状态栏 */}
        {todos.length > 0 && (
          <div className="status-bar">
            <div className="status-left">
              <span className="status-text">共 {todos.length} 项 · {completedTodoCount} 完成</span>
              {completedTodoCount > 0 && (
                <button className="clear-btn" onClick={handleClearCompleted}>
                  🗑️ 清除已完成
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 悬浮搜索弹窗 */}
      {showSearch && (
        <>
          <div className="search-overlay" onClick={() => { setShowSearch(false); setTempSearchQuery('') }} />
          <div className="search-modal">
            <div className="search-modal-input">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                ref={searchRef}
                type="text"
                placeholder="搜索任务..."
                value={tempSearchQuery}
                onChange={(e) => setTempSearchQuery(e.target.value)}
                onCompositionStart={() => setIsSearchComposing(true)}
                onCompositionEnd={() => setIsSearchComposing(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isSearchComposing) {
                    setSearchQuery(tempSearchQuery)
                    setShowSearch(false)
                  } else if (e.key === 'Escape') {
                    setTempSearchQuery('')
                    setShowSearch(false)
                  }
                }}
                autoFocus
              />
              {tempSearchQuery && (
                <button className="search-clear" onClick={() => setTempSearchQuery('')}>×</button>
              )}
            </div>
            
            {/* 搜索预览结果 */}
            <div className="search-results">
              {tempSearchQuery ? (
                (() => {
                  const results = todos.filter(t => 
                    t.text.toLowerCase().includes(tempSearchQuery.toLowerCase())
                  ).slice(0, 5)
                  
                  return results.length > 0 ? (
                    <>
                      <div className="search-results-header">
                        找到 {todos.filter(t => t.text.toLowerCase().includes(tempSearchQuery.toLowerCase())).length} 个匹配项
                      </div>
                      {results.map(todo => (
                        <div 
                          key={todo.id} 
                          className={`search-result-item ${todo.completed ? 'completed' : ''}`}
                          onClick={() => {
                            setSearchQuery(tempSearchQuery)
                            setShowSearch(false)
                          }}
                        >
                          <span className={`result-priority priority-${todo.priority}`}>
                            {todo.priority === 'high' ? '●' : todo.priority === 'medium' ? '◐' : '○'}
                          </span>
                          <span className="result-text">{todo.text}</span>
                          {todo.completed && <span className="result-done">✓</span>}
                        </div>
                      ))}
                      {todos.filter(t => t.text.toLowerCase().includes(tempSearchQuery.toLowerCase())).length > 5 && (
                        <div className="search-results-more">
                          按 Enter 查看全部结果
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="search-no-results">
                      <span>🔍</span>
                      <p>没有找到匹配的任务</p>
                    </div>
                  )
                })()
              ) : (
                <div className="search-hint">
                  <p>输入关键词搜索任务</p>
                  <div className="search-shortcuts">
                    <span><kbd>Enter</kbd> 确认搜索</span>
                    <span><kbd>Esc</kbd> 关闭</span>
                  </div>
                </div>
              )}
            </div>

            {searchQuery && (
              <div className="search-current">
                当前筛选: <strong>{searchQuery}</strong>
                <button onClick={() => { setSearchQuery(''); setShowSearch(false) }}>清除</button>
              </div>
            )}
          </div>
        </>
      )}

      {/* 撤销提示 */}
      {showUndoToast && (
        <div className="undo-toast">
          <span>已删除任务</span>
          <button onClick={undoDelete}>撤销 (⌘Z)</button>
        </div>
      )}

      {/* 返回顶部按钮 */}
      {showScrollTop && (
        <button className="scroll-top-btn" onClick={scrollToTop} title="返回顶部">
          ↑
        </button>
      )}

      {/* 清除确认弹窗 */}
      {showClearConfirm && (
        <>
          <div className="confirm-overlay" onClick={() => setShowClearConfirm(false)} />
          <div className="confirm-dialog">
            <div className="confirm-icon">🗑️</div>
            <div className="confirm-title">确认清除</div>
            <div className="confirm-message">
              确定要清除 <strong>{completedTodoCount}</strong> 个已完成的任务吗？
              <br />
              <span className="confirm-hint">此操作可通过 ⌘Z 撤销</span>
            </div>
            <div className="confirm-actions">
              <button className="confirm-cancel" onClick={() => setShowClearConfirm(false)}>取消</button>
              <button className="confirm-ok" onClick={confirmClearCompleted}>确认清除</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default App
