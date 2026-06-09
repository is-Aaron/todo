import { contextBridge, ipcRenderer } from 'electron'
import type { Todo } from '../src/types'

// 暴露安全的 API 给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  loadTodos: (): Promise<Todo[]> => ipcRenderer.invoke('load-todos'),
  saveTodos: (todos: Todo[]): Promise<boolean> => ipcRenderer.invoke('save-todos', todos),
})

