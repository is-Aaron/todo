import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import fs from 'fs'

// 定义 Todo 类型（与前端保持一致）
interface Todo {
  id: string
  text: string
  completed: boolean
  createdAt: number
  completedAt?: number
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  order?: number
}

// 数据持久化路径
const userDataPath = app.getPath('userData')
const todosFilePath = path.join(userDataPath, 'todos.json')

// 读取 todos
function loadTodos(): Todo[] {
  try {
    if (fs.existsSync(todosFilePath)) {
      const data = fs.readFileSync(todosFilePath, 'utf-8')
      const parsed = JSON.parse(data)
      // 验证数据格式
      if (Array.isArray(parsed)) {
        return parsed as Todo[]
      }
    }
  } catch (error) {
    console.error('Failed to load todos:', error)
  }
  return []
}

// 保存 todos
function saveTodos(todos: Todo[]): void {
  try {
    // 确保目录存在
    if (!fs.existsSync(userDataPath)) {
      fs.mkdirSync(userDataPath, { recursive: true })
    }
    fs.writeFileSync(todosFilePath, JSON.stringify(todos, null, 2))
  } catch (error) {
    console.error('Failed to save todos:', error)
  }
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 480,
    height: 700,
    minWidth: 400,
    minHeight: 500,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 15, y: 15 },
    vibrancy: 'under-window',
    visualEffectState: 'active',
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  // 开发模式加载本地服务器，生产模式加载打包文件
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

// IPC 处理
ipcMain.handle('load-todos', (): Todo[] => {
  return loadTodos()
})

ipcMain.handle('save-todos', (_event, todos: Todo[]): boolean => {
  saveTodos(todos)
  return true
})

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

