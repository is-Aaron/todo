import { Component, ReactNode, ErrorInfo } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: (error: Error, resetError: () => void) => ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

/**
 * React Error Boundary 组件
 * 用于捕获子组件树中的 JavaScript 错误，并显示备用 UI
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
    }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // 更新 state 使下一次渲染能够显示降级后的 UI
    return {
      hasError: true,
      error,
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // 你也可以将错误日志上报给服务器
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  resetError = (): void => {
    this.setState({
      hasError: false,
      error: null,
    })
  }

  render(): ReactNode {
    if (this.state.hasError && this.state.error) {
      // 如果提供了自定义 fallback，使用它
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.resetError)
      }

      // 默认错误 UI
      return (
        <div className="error-boundary">
          <div className="error-content">
            <div className="error-icon">⚠️</div>
            <h1>出错了</h1>
            <p className="error-message">
              应用遇到了一个错误，我们已经记录了这个问题。
            </p>
            <details className="error-details">
              <summary>错误详情</summary>
              <pre>{this.state.error.toString()}</pre>
              {this.state.error.stack && (
                <pre className="error-stack">{this.state.error.stack}</pre>
              )}
            </details>
            <div className="error-actions">
              <button onClick={this.resetError} className="error-retry-btn">
                重试
              </button>
              <button
                onClick={() => window.location.reload()}
                className="error-reload-btn"
              >
                重新加载应用
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
