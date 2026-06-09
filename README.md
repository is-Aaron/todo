<div align="center">

# 📝 Todo

一个功能完善、设计精美的 macOS 桌面待办事项应用

使用 Electron + React + TypeScript 构建

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Electron](https://img.shields.io/badge/Electron-28-47848F?logo=electron)](https://www.electronjs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite)](https://vitejs.dev/)

[功能特性](#-功能特性) • [下载安装](#-下载安装) • [快速开始](#-快速开始) • [开发指南](#-开发指南) • [贡献](#-贡献)

---

</div>

## 📸 应用预览

<!-- TODO: 添加应用截图 -->
<!-- ![应用主界面](docs/screenshots/main.png) -->
<!-- ![深色主题](docs/screenshots/dark-theme.png) -->
<!-- ![统计面板](docs/screenshots/stats.png) -->

> 💡 **提示**: 如需添加截图，请将图片放在 `docs/screenshots/` 目录下

## ✨ 功能特性

### 核心功能
- ✅ **任务管理** - 添加、编辑、删除任务
- ✅ **完成状态** - 标记任务完成/未完成，自动记录完成时间
- ✅ **优先级** - 三级优先级（高/中/低）标记
- ✅ **截止日期** - 设置任务截止日期，自动逾期提醒
- ✅ **状态过滤** - 按状态筛选（全部/待办/已完成）
- ✅ **智能排序** - 支持按时间/优先级/截止日期排序

### 高级功能
- 🔍 **全局搜索** - 实时搜索任务，支持快捷键 `⌘F`
- 📅 **日历视图** - 按日期查看任务的创建和完成情况
- 📊 **统计面板** - 任务完成趋势、优先级分布等可视化数据
- 🗑️ **撤销删除** - 支持撤销已删除的任务 `⌘Z`
- 💾 **数据管理** - 导出/导入任务数据（JSON 格式）
- 🎨 **主题切换** - 深色/浅色主题自由切换
- 🌐 **输入法优化** - 完美支持中文输入法，Enter 键不会误触

### 用户体验
- ⚡️ **性能优化** - 使用 React.memo、useMemo、useCallback 优化渲染
- 🎯 **快捷键支持** - 丰富的键盘快捷键操作
- 🪟 **原生体验** - macOS 原生窗口风格（毛玻璃效果、无边框窗口）
- ✨ **流畅动画** - 精心设计的过渡动画和交互效果
- 💽 **本地存储** - 数据安全存储在本地，支持自动保存

## 🎯 快捷键

| 快捷键 | 功能 |
|--------|------|
| `⌘N` | 聚焦到输入框，新建任务 |
| `⌘F` | 打开搜索面板 |
| `⌘Z` | 撤销删除 |
| `⌘1` | 显示全部任务 |
| `⌘2` | 显示待办任务 |
| `⌘3` | 显示已完成任务 |
| `Esc` | 关闭弹窗 |
| `Enter` | 确认操作（智能识别输入法状态） |

## 💻 下载安装

### macOS

**系统要求**: macOS 11.0 或更高版本（支持 Apple Silicon 和 Intel）

#### 方式 1: 下载安装包（推荐）

1. 前往 [Releases](https://github.com/YOUR_USERNAME/todo/releases) 页面
2. 下载最新版本的 `.dmg` 文件
3. 打开 DMG 文件，将应用拖入 Applications 文件夹
4. 启动应用

#### 方式 2: 从源码构建

```bash
# 克隆仓库
git clone https://github.com/YOUR_USERNAME/todo.git
cd todo

# 安装依赖
npm install

# 构建应用
npm run electron:build

# 应用会生成在 release/ 目录下
```

### Windows / Linux

目前仅支持 macOS，Windows 和 Linux 版本计划中。如果你对跨平台适配感兴趣，欢迎贡献！

## 🛠 技术栈

<div align="center">

| 技术 | 版本 | 用途 |
|------|------|------|
| [Electron](https://www.electronjs.org/) | 28 | 跨平台桌面应用框架 |
| [React](https://reactjs.org/) | 18 | 用户界面库（Hooks、Portal） |
| [TypeScript](https://www.typescriptlang.org/) | 5 | 类型安全的 JavaScript |
| [Vite](https://vitejs.dev/) | 5 | 现代化构建工具，快速热更新 |
| [UUID](https://github.com/uuidjs/uuid) | 9 | 生成唯一任务 ID |

</div>

## 🚀 快速开始

### 前置要求

- **Node.js** 16.x 或更高版本
- **npm** 7.x 或更高版本（或使用 yarn/pnpm）
- **macOS** 11.0+ （用于构建 macOS 应用）

### 安装步骤

```bash
# 1. 克隆仓库
git clone https://github.com/YOUR_USERNAME/todo.git
cd todo

# 2. 安装依赖
npm install

# 3. 启动开发模式
npm run electron:dev
```

### 📜 可用脚本

| 命令 | 说明 | 用途 |
|------|------|------|
| `npm run dev` | 启动 Vite 开发服务器 | 在浏览器中预览 UI |
| `npm run electron:dev` | 启动 Electron 开发模式 | 开发桌面应用（推荐） |
| `npm run build` | 构建前端和打包应用 | 完整构建流程 |
| `npm run electron:build` | 仅打包 Electron 应用 | 生成安装包 |
| `npm run preview` | 预览生产构建 | 测试构建结果 |

### 📦 构建产物

构建后的应用会输出到 `release/` 目录：

```
release/
├── Todo-1.0.0-arm64.dmg        # macOS 安装镜像（推荐分发）
├── Todo-1.0.0-arm64-mac.zip    # macOS 应用压缩包
├── Todo-1.0.0-arm64.dmg.blockmap
└── mac-arm64/
    └── Todo.app                 # 未签名的应用程序
```

## 📁 项目结构

```
todo/
├── electron/              # Electron 主进程代码
│   ├── main.ts           # 主进程入口（窗口管理、数据持久化）
│   └── preload.ts        # 预加载脚本（IPC 通信桥接）
├── src/                  # React 前端代码
│   ├── components/       # React 组件
│   │   ├── TodoItem.tsx  # 任务项组件（支持编辑、优先级、日期）
│   │   ├── Calendar.tsx  # 日历组件
│   │   └── Stats.tsx     # 统计面板组件
│   ├── App.tsx           # 主应用组件（状态管理、业务逻辑）
│   ├── main.tsx          # React 入口文件
│   ├── index.css         # 全局样式（主题、动画、响应式）
│   └── types.ts          # TypeScript 类型定义
├── assets/               # 静态资源
│   └── icon.svg          # 应用图标源文件
├── build/                # 构建产物
│   └── icon.icns         # macOS 应用图标（自动生成）
├── scripts/              # 构建脚本
│   └── *.js              # 图标生成脚本
├── .gitignore            # Git 忽略文件配置
├── index.html            # HTML 模板
├── package.json          # 项目配置和依赖
├── tsconfig.json         # TypeScript 配置
└── vite.config.ts        # Vite 配置（Electron 插件）
```

## 🎨 设计特点

### 视觉设计
- **现代化 UI** - 采用扁平化设计风格，简洁美观
- **毛玻璃效果** - macOS 原生的半透明背景效果
- **无边框窗口** - 自定义标题栏，沉浸式体验
- **流畅动画** - 精心调优的过渡效果和微交互

### 交互设计
- **直观操作** - 所见即所得的编辑体验
- **即时反馈** - 操作后立即显示结果
- **撤销机制** - 关键操作支持撤销，避免误操作
- **确认弹窗** - 危险操作需要二次确认

### 数据设计
- **自动保存** - 使用防抖优化，减少 I/O 操作
- **智能排序** - 未完成任务按截止日期和优先级排序
- **状态追踪** - 记录创建时间和完成时间

## 🔧 性能优化

- ✅ **React.memo** - 避免不必要的组件重渲染
- ✅ **useMemo** - 缓存计算密集型结果（排序、过滤）
- ✅ **useCallback** - 缓存回调函数，避免子组件重渲染
- ✅ **节流/防抖** - 优化滚动监听和自动保存
- ✅ **Portal** - 弹窗渲染到 body，避免层级问题

## 🐛 问题反馈与支持

遇到问题或有建议？我们很乐意听到您的反馈！

### 报告 Bug

如果发现 Bug，请通过以下方式报告：

1. 前往 [Issues](https://github.com/YOUR_USERNAME/todo/issues) 页面
2. 点击 "New Issue"
3. 选择 "Bug Report" 模板
4. 填写详细信息：
   - 操作系统版本
   - 应用版本
   - 复现步骤
   - 预期行为 vs 实际行为
   - 截图（如果适用）

### 功能请求

想要新功能？

1. 前往 [Issues](https://github.com/YOUR_USERNAME/todo/issues)
2. 选择 "Feature Request" 模板
3. 描述您的想法和使用场景

### 已知问题

- ✅ **输入法冲突** - Enter 键在中文输入法选词时会误触提交
  - **状态**: 已解决
  - **方案**: 使用 `onCompositionStart/End` 事件追踪输入法状态

### 常见问题 (FAQ)

<details>
<summary><b>Q: 数据存储在哪里？</b></summary>

数据以 JSON 格式存储在：
- macOS: `~/Library/Application Support/todo/todos.json`

数据完全本地化，不会上传到云端。

</details>

<details>
<summary><b>Q: 如何备份数据？</b></summary>

方式 1: 在应用内使用「导出」功能（设置 → 数据管理 → 导出）  
方式 2: 直接复制上述 JSON 文件

</details>

<details>
<summary><b>Q: 支持 Windows/Linux 吗？</b></summary>

目前仅支持 macOS。跨平台支持在开发计划中，欢迎贡献代码！

</details>

<details>
<summary><b>Q: 应用是否开源？</b></summary>

是的！本项目采用 MIT 许可证，完全开源。

</details>

## 📝 开发说明

### 数据存储
- 数据存储在用户目录: `~/Library/Application Support/todo/todos.json`
- 使用 Electron 的 `app.getPath('userData')` 获取用户数据目录
- 自动创建目录和文件，无需手动配置

### 添加新功能
1. 在 `types.ts` 中定义类型
2. 在 `App.tsx` 中实现业务逻辑
3. 在 `components/` 中创建或更新组件
4. 在 `index.css` 中添加样式

## 📦 构建说明

### macOS 应用签名
如果需要分发应用，需要配置代码签名：

1. 在 `package.json` 的 `build.mac` 中添加:
```json
{
  "identity": "Developer ID Application: Your Name (TEAM_ID)"
}
```

2. 运行构建命令:
```bash
npm run electron:build
```

## 🤝 贡献

我们欢迎所有形式的贡献！无论是修复 Bug、添加新功能还是改进文档。

### 如何贡献

1. **Fork 本仓库**
   ```bash
   # 点击页面右上角的 "Fork" 按钮
   ```

2. **克隆你的 Fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/todo.git
   cd todo
   ```

3. **创建功能分支**
   ```bash
   git checkout -b feature/amazing-feature
   # 或
   git checkout -b fix/bug-description
   ```

4. **提交更改**
   ```bash
   git add .
   git commit -m "feat: 添加某个很棒的功能"
   ```
   
   提交信息格式建议遵循 [Conventional Commits](https://www.conventionalcommits.org/)：
   - `feat:` 新功能
   - `fix:` Bug 修复
   - `docs:` 文档更新
   - `style:` 代码格式调整
   - `refactor:` 代码重构
   - `perf:` 性能优化
   - `test:` 测试相关
   - `chore:` 构建/工具链更新

5. **推送到 GitHub**
   ```bash
   git push origin feature/amazing-feature
   ```

6. **创建 Pull Request**
   - 前往你的 Fork 页面
   - 点击 "New Pull Request"
   - 填写 PR 描述，说明你的更改

### 贡献指南

- 遵循现有代码风格
- 为新功能添加适当的注释
- 确保代码通过 TypeScript 类型检查
- 测试你的更改
- 更新相关文档

### 开发环境设置

详见 [开发说明](#-开发说明) 部分。

### 贡献者

感谢所有贡献者！

<!-- 添加贡献者列表 -->
<!-- [![Contributors](https://contrib.rocks/image?repo=YOUR_USERNAME/todo)](https://github.com/YOUR_USERNAME/todo/graphs/contributors) -->

## 🌟 Star History

如果这个项目对你有帮助，请给它一个 ⭐️！

<!-- [![Star History Chart](https://api.star-history.com/svg?repos=YOUR_USERNAME/todo&type=Date)](https://star-history.com/#YOUR_USERNAME/todo&Date) -->

## 📄 许可证

本项目采用 **MIT 许可证** - 查看 [LICENSE](LICENSE) 文件了解详情。

这意味着你可以自由地：
- ✅ 商业使用
- ✅ 修改代码
- ✅ 分发
- ✅ 私人使用

唯一的要求是保留版权和许可声明。

---

<div align="center">

**Made with ❤️ using Electron + React + TypeScript**

如果觉得项目不错，欢迎 Star ⭐️

[⬆️ 回到顶部](#-todo)

</div>
