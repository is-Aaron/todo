export type Priority = 'low' | 'medium' | 'high'

export const PRIORITY_CONFIG = {
  low: { label: '低', color: '#6b7280', icon: '○' },
  medium: { label: '中', color: '#f59e0b', icon: '◐' },
  high: { label: '高', color: '#ef4444', icon: '●' },
} as const

export type SortBy = 'created' | 'priority' | 'dueDate' | 'manual'

export interface Todo {
  id: string
  text: string
  completed: boolean
  createdAt: number
  completedAt?: number  // 完成时间
  priority: Priority    // 优先级
  dueDate?: string      // 截止日期 (YYYY-MM-DD)
  order?: number        // 手动排序顺序
}

export interface ElectronAPI {
  loadTodos: () => Promise<Todo[]>
  saveTodos: (todos: Todo[]) => Promise<boolean>
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}

